import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// 直接配置 Supabase 连接
const supabase = createClient(
  'https://pfkqocxbvnfebuhrjnxm.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBma3FvY3hidm5mZWJ1aHJqbnhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI0OTMwNjksImV4cCI6MjA2ODA2OTA2OX0.B-IoA9SkLH8tmj9xXObklN9PmDj1jnj9B9lpChDDgMM'
);

const DailyStatsSimple = () => {
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // 汇率状态 - 固定为20.0
  const [exchangeRate, setExchangeRate] = useState(20.0);
  const [exchangeLoading, setExchangeLoading] = useState(false);
  
  // 筛选器状态
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedPersons, setSelectedPersons] = useState([]);
  const [availablePersons, setAvailablePersons] = useState([]);
  
  // 处理后的数据
  const [filteredData, setFilteredData] = useState([]);
  const [tableData, setTableData] = useState({ dates: [], persons: [], roiMatrix: {} });

  useEffect(() => {
    loadDailyStats();
    loadExchangeRate();
  }, []);

  useEffect(() => {
    processFilteredData();
  }, [rawData, startDate, endDate, selectedPersons, exchangeRate]);

  const loadDailyStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('开始获取数据...');
      
      const { data, error } = await supabase
        .from('app_e87b41cfe355428b8146f8bae8184e10_ad_data_entries')
        .select('*')
        .order('date', { ascending: false });
      
      if (error) {
        console.error('数据库查询错误:', error);
        setError(error.message);
        return;
      }
      
      console.log('获取到的原始数据:', data);
      console.log('数据条数:', data?.length || 0);
      
      if (!data || data.length === 0) {
        console.log('没有数据');
        setRawData([]);
        return;
      }
      
      // 保存原始数据
      setRawData(data);
      
      // 提取所有投放人员
      const persons = [...new Set(data.map(record => record.staff || '未知'))].sort();
      setAvailablePersons(persons);
      setSelectedPersons(persons); // 默认选择所有人员
      
      // 设置默认日期范围
      const dates = data.map(record => record.date).sort();
      const earliestDate = dates[0];
      const latestDate = dates[dates.length - 1];
      
      if (!startDate) setStartDate(earliestDate);
      if (!endDate) setEndDate(latestDate);
      
      console.log('原始数据加载完成:', data.length, '条记录');
      console.log('投放人员:', persons);
      console.log('日期范围:', earliestDate, '到', latestDate);
    } catch (error) {
      console.error('Error loading daily stats:', error);
      setError(error.message);
      setStats([]);
    } finally {
      setLoading(false);
    }
  };

  const loadExchangeRate = async () => {
    try {
      setExchangeLoading(true);
      // 固定汇率：1 USD = 20 MXN
      setExchangeRate(20.0);
      console.log('使用固定汇率 USD/MXN:', 20.0);
    } catch (error) {
      console.error('设置汇率失败:', error);
      // 使用备用汇率
      setExchangeRate(20.0);
    } finally {
      setExchangeLoading(false);
    }
  };

  const processFilteredData = () => {
    if (!rawData.length) return;

    // 筛选数据
    const filtered = rawData.filter(record => {
      const recordDate = record.date;
      const staff = record.staff || '未知';
      
      // 日期筛选
      const dateInRange = (!startDate || recordDate >= startDate) && 
                         (!endDate || recordDate <= endDate);
      
      // 人员筛选
      const personSelected = selectedPersons.length === 0 || selectedPersons.includes(staff);
      
      return dateInRange && personSelected;
    });

    console.log('筛选后数据:', filtered.length, '条记录');
    setFilteredData(filtered);

    // 按日期和投放人员分组统计
    const statsMap = {};
    
    filtered.forEach(record => {
      const staffName = record.staff || '未知';
      const key = `${record.date}_${staffName}`;
      
      if (!statsMap[key]) {
        statsMap[key] = {
          date: record.date,
          staff: staffName,
          ad_spend: 0,                    // 广告花费 (USD)
          credit_card_amount: 0,          // 收款金额 (MXN)
          payment_info_count: 0,          // 添加信息数量
          credit_card_orders: 0,          // 订单数量
          roi: 0,                         // ROI
          cost_per_info: 0,              // 单次添加成本 (USD)
          credit_card_amount_usd: 0       // 收款金额转USD
        };
      }
      
      const stat = statsMap[key];
      stat.ad_spend += parseFloat(record.ad_spend || 0);
      stat.credit_card_amount += parseFloat(record.credit_card_amount || 0);
      stat.payment_info_count += parseInt(record.payment_info_count || 0);
      stat.credit_card_orders += parseInt(record.credit_card_orders || 0);
    });
    
    // 计算ROI和成本指标
    Object.values(statsMap).forEach(stat => {
      // 将MXN收款金额转换为USD
      stat.credit_card_amount_usd = exchangeRate > 0 ? (stat.credit_card_amount / exchangeRate) : 0;
      
      // ROI = 收款金额(USD) / 广告花费(USD)
      stat.roi = stat.ad_spend > 0 ? (stat.credit_card_amount_usd / stat.ad_spend) : 0;
      
      // 单次添加成本 = 广告花费 / 添加信息数量
      stat.cost_per_info = stat.payment_info_count > 0 ? (stat.ad_spend / stat.payment_info_count) : 0;
    });

    // 生成表格数据结构
    generateTableData(Object.values(statsMap));
  };

  const generateTableData = (stats) => {
    // 获取所有日期和人员
    const dates = [...new Set(stats.map(s => s.date))].sort().reverse(); // 最新日期在前
    const persons = [...new Set(stats.map(s => s.staff))].sort();
    
    // 创建ROI矩阵
    const roiMatrix = {};
    
    dates.forEach(date => {
      roiMatrix[date] = {};
      persons.forEach(person => {
        const stat = stats.find(s => s.date === date && s.staff === person);
        roiMatrix[date][person] = stat ? stat : null;
      });
    });
    
    setTableData({ dates, persons, roiMatrix });
  };

  const handlePersonToggle = (person) => {
    setSelectedPersons(prev => {
      if (prev.includes(person)) {
        return prev.filter(p => p !== person);
      } else {
        return [...prev, person];
      }
    });
  };

  const handleSelectAllPersons = () => {
    setSelectedPersons(availablePersons);
  };

  const handleClearAllPersons = () => {
    setSelectedPersons([]);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full"></div>
          <span className="ml-2 text-gray-600">正在加载数据...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-red-800 font-medium">数据加载错误</h3>
          <p className="text-red-600 text-sm mt-1">{error}</p>
          <button 
            onClick={loadDailyStats}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            重新加载
          </button>
        </div>
      </div>
    );
  }

  if (rawData.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">暂无数据</h3>
          <p className="mt-1 text-sm text-gray-500">还没有每日统计数据</p>
          <button 
            onClick={loadDailyStats}
            className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            刷新数据
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* 标题和刷新按钮 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">每日统计 - ROI分析</h1>
          <p className="text-sm text-gray-500">
            原始数据 {rawData.length} 条 | 筛选后数据 {filteredData.length} 条 | 
            显示范围 {startDate} 到 {endDate}
          </p>
          <div className="flex items-center space-x-4 mt-2">
            <span className="text-sm text-gray-600">
              固定汇率: 1 USD = 20.0000 MXN
            </span>
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
              固定汇率
            </span>
          </div>
        </div>
        <button 
          onClick={loadDailyStats}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center space-x-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>刷新数据</span>
        </button>
      </div>

      {/* 筛选器 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">数据筛选</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 日期筛选 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">日期范围</label>
            <div className="flex space-x-2">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="flex items-center text-gray-500">至</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* 人员筛选 */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">投放人员</label>
              <div className="flex space-x-2">
                <button
                  onClick={handleSelectAllPersons}
                  className="text-xs text-blue-600 hover:text-blue-800"
                >
                  全选
                </button>
                <button
                  onClick={handleClearAllPersons}
                  className="text-xs text-gray-600 hover:text-gray-800"
                >
                  清空
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {availablePersons.map(person => (
                <label key={person} className="flex items-center space-x-1">
                  <input
                    type="checkbox"
                    checked={selectedPersons.includes(person)}
                    onChange={() => handlePersonToggle(person)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{person}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ROI表格 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">ROI矩阵 (收款金额USD/广告花费USD)</h3>
          <p className="text-sm text-gray-500 mt-1">
            绿色表示ROI &gt; 1.0 (盈利)，红色表示ROI &lt; 1.0 (亏损)，灰色表示无数据<br/>
            显示信息：ROI / 单次添加成本 / 添加信息数 / 收款金额(USD)/广告花费(USD)
          </p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sticky left-0 bg-gray-50">
                  日期
                </th>
                {tableData.persons.map(person => (
                  <th key={person} className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {person}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {tableData.dates.map((date, dateIndex) => (
                <tr key={date} className={dateIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 sticky left-0 bg-inherit">
                    {date}
                  </td>
                  {tableData.persons.map(person => {
                    const data = tableData.roiMatrix[date]?.[person];
                    if (!data) {
                      return (
                        <td key={person} className="px-6 py-4 whitespace-nowrap text-center">
                          <span className="text-gray-400">-</span>
                        </td>
                      );
                    }
                    
                    const roi = data.roi;
                    const roiColor = roi > 1.0 ? 'text-green-600 bg-green-50' : 
                                   roi > 0 ? 'text-red-600 bg-red-50' : 'text-gray-500';
                    
                    return (
                      <td key={person} className="px-3 py-4 whitespace-nowrap text-center">
                        <div className={`inline-block px-2 py-1 rounded text-sm font-medium ${roiColor}`}>
                          {roi.toFixed(6).replace(/\.?0+$/, '')}
                        </div>
                        <div className="text-xs text-gray-500 mt-1 space-y-0.5">
                          <div>单次成本: ${data.cost_per_info.toFixed(2)}</div>
                          <div>添加信息: {data.payment_info_count}</div>
                          <div>收款: ${data.credit_card_amount_usd.toFixed(0)} (${data.credit_card_amount.toFixed(0)} MXN)</div>
                          <div>花费: ${data.ad_spend.toFixed(0)}</div>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 数据为空提示 */}
      {tableData.dates.length === 0 && (
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">筛选条件下无数据</h3>
          <p className="mt-1 text-sm text-gray-500">请调整筛选条件</p>
        </div>
      )}
    </div>
  );
};

export default DailyStatsSimple;
