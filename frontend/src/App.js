import React, { useState, useEffect } from 'react';
import './App.css';

// Mock data for demonstration
const mockCustomers = {
  '+1234567890': {
    id: 1,
    name: 'John Smith',
    phoneNumber: '+1234567890',
    email: 'john.smith@email.com',
    address: '123 Main St, New York, NY 10001',
    accountType: 'Premium',
    customerStatus: 'Active',
    createdDate: '2023-11-01',
    notes: 'VIP customer, prefers phone support',
    recentCalls: [
      {
        id: 1,
        callStartTime: '2024-01-15T10:30:00Z',
        callEndTime: '2024-01-15T10:35:00Z',
        callStatus: 'Completed',
        callType: 'Support',
        duration: 300,
        notes: 'Resolved billing inquiry',
        agentName: 'Agent Johnson',
        accentConversionUsed: true
      }
    ]
  },
  '+1555123456': {
    id: 3,
    name: 'Raj Patel',
    phoneNumber: '+1555123456',
    email: 'raj.patel@email.com',
    address: '789 Pine St, Chicago, IL 60601',
    accountType: 'Premium',
    customerStatus: 'Active',
    createdDate: '2023-10-15',
    notes: 'Prefers American accent for support calls',
    recentCalls: []
  }
};

function App() {
  const [currentCall, setCurrentCall] = useState(null);
  const [incomingCalls, setIncomingCalls] = useState([]);
  const [isConnected, setIsConnected] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isVoiceModulationActive, setIsVoiceModulationActive] = useState(false);
  const [callStartTime, setCallStartTime] = useState(null);
  const [callDuration, setCallDuration] = useState(0);
  const agentName = 'Agent Smith';

  // Update call duration every second
  useEffect(() => {
    let interval = null;
    if (currentCall && callStartTime) {
      interval = setInterval(() => {
        setCallDuration(Math.floor((Date.now() - callStartTime) / 1000));
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(interval);
  }, [currentCall, callStartTime]);

  // Simulate incoming calls
  useEffect(() => {
    const simulateCall = () => {
      const phoneNumbers = ['+1234567890', '+1555123456'];
      const randomPhone = phoneNumbers[Math.floor(Math.random() * phoneNumbers.length)];
      const customer = mockCustomers[randomPhone];
      
      const incomingCall = {
        callId: `call_${Date.now()}`,
        phoneNumber: randomPhone,
        callTime: new Date().toISOString(),
        callType: 'Incoming',
        callerName: customer.name,
        customer: customer
      };

      setIncomingCalls(prev => [...prev, incomingCall]);

      // Auto-remove after 30 seconds
      setTimeout(() => {
        setIncomingCalls(prev => prev.filter(call => call.callId !== incomingCall.callId));
      }, 30000);
    };

    // First call after 3 seconds, then every 45 seconds
    setTimeout(simulateCall, 3000);
    const interval = setInterval(simulateCall, 45000);

    return () => clearInterval(interval);
  }, []);

  const handleAnswerCall = (incomingCall) => {
    setCurrentCall(incomingCall);
    setCallStartTime(Date.now());
    setIncomingCalls(prev => prev.filter(call => call.callId !== incomingCall.callId));
  };

  const handleRejectCall = (callId) => {
    setIncomingCalls(prev => prev.filter(call => call.callId !== callId));
  };

  const handleEndCall = () => {
    setCurrentCall(null);
    setCallStartTime(null);
    setCallDuration(0);
    setIsVoiceModulationActive(false);
  };

  const toggleVoiceModulation = () => {
    setIsVoiceModulationActive(!isVoiceModulationActive);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const formatDuration = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                <span className="text-white font-bold">📞</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Customer Support Portal</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className={`flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                isConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  isConnected ? 'bg-green-500' : 'bg-red-500'
                }`} />
                {isConnected ? 'Connected' : 'Disconnected'}
              </div>
              <div className="text-sm text-gray-600">
                Agent: <span className="font-medium">{agentName}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Current Call Section */}
          <div className="lg:col-span-2">
            {currentCall ? (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Active Call</h2>
                  <div className="flex items-center space-x-2">
                    <div className="text-sm text-gray-600">
                      Duration: {formatDuration(callDuration)}
                    </div>
                    <div className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      ACTIVE
                    </div>
                  </div>
                </div>

                {/* Customer Information */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Customer Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-600">Name</div>
                      <div className="font-medium text-gray-900">{currentCall.customer.name}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Phone</div>
                      <div className="font-medium text-gray-900">{currentCall.customer.phoneNumber}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Email</div>
                      <div className="font-medium text-gray-900">{currentCall.customer.email}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Account Type</div>
                      <div className="font-medium text-gray-900">{currentCall.customer.accountType}</div>
                    </div>
                    <div className="md:col-span-2">
                      <div className="text-sm text-gray-600">Address</div>
                      <div className="font-medium text-gray-900">{currentCall.customer.address}</div>
                    </div>
                    <div className="md:col-span-2">
                      <div className="text-sm text-gray-600">Notes</div>
                      <div className="font-medium text-gray-900">{currentCall.customer.notes}</div>
                    </div>
                  </div>
                </div>

                {/* Call Controls */}
                <div className="flex items-center justify-center space-x-4 mb-6">
                  <button
                    onClick={toggleMute}
                    className={`p-3 rounded-full transition-colors ${
                      isMuted ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted ? '🔇' : '🎤'}
                  </button>
                  
                  <button
                    onClick={toggleVoiceModulation}
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                      isVoiceModulationActive
                        ? 'bg-green-600 text-white shadow-lg transform scale-105'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                    style={isVoiceModulationActive ? {
                      boxShadow: '0 0 20px rgba(34, 197, 94, 0.4)',
                      animation: 'pulse 2s infinite'
                    } : {}}
                  >
                    {isVoiceModulationActive ? '🗣️ Indian → American (ON)' : '🔄 Accent Conversion (OFF)'}
                  </button>
                  
                  <button
                    onClick={handleEndCall}
                    className="p-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                    title="End Call"
                  >
                    📞
                  </button>
                </div>

                {/* Call History */}
                {currentCall.customer.recentCalls.length > 0 && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Call History</h3>
                    <div className="space-y-2">
                      {currentCall.customer.recentCalls.map((call) => (
                        <div key={call.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <div className="font-medium text-gray-900">
                              {formatDate(call.callStartTime)} - {call.callType}
                            </div>
                            <div className="text-sm text-gray-600">
                              Agent: {call.agentName} • Duration: {Math.floor(call.duration / 60)}m {call.duration % 60}s
                            </div>
                            {call.notes && (
                              <div className="text-sm text-gray-600 mt-1">{call.notes}</div>
                            )}
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              {call.callStatus}
                            </div>
                            {call.accentConversionUsed && (
                              <div className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                Voice Converted
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center py-12">
                <div className="text-6xl mb-4">📞</div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">No Active Call</h2>
                <p className="text-gray-600">Customer information will appear here when a call comes in</p>
              </div>
            )}
          </div>

          {/* Incoming Calls Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Incoming Calls</h3>
              
              {incomingCalls.length > 0 ? (
                <div className="space-y-3">
                  {incomingCalls.map((call) => (
                    <div
                      key={call.callId}
                      className="p-4 border-2 border-green-200 bg-green-50 rounded-lg"
                      style={{
                        animation: 'pulse 2s infinite',
                        boxShadow: '0 0 15px rgba(34, 197, 94, 0.3)'
                      }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center">
                          <div className="text-2xl mr-3">📞</div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {call.callerName || 'Unknown Caller'}
                            </div>
                            <div className="text-sm text-gray-600">{call.phoneNumber}</div>
                          </div>
                        </div>
                      </div>
                      
                      {call.customer && (
                        <div className="mb-3 p-2 bg-white rounded border">
                          <div className="text-sm">
                            <div className="font-medium">{call.customer.name}</div>
                            <div className="text-gray-600">{call.customer.accountType} • {call.customer.customerStatus}</div>
                          </div>
                        </div>
                      )}
                      
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleAnswerCall(call)}
                          className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors text-sm font-medium"
                          disabled={!!currentCall}
                        >
                          Answer
                        </button>
                        <button
                          onClick={() => handleRejectCall(call.callId)}
                          className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-4xl mb-3">📞</div>
                  <p>No incoming calls</p>
                </div>
              )}
            </div>

            {/* System Status */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Connection</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Connected
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Voice Modulation</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Available
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Active Calls</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {currentCall ? 1 : 0}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <button 
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
                  onClick={() => {
                    const phoneNumbers = ['+1234567890', '+1555123456'];
                    const randomPhone = phoneNumbers[Math.floor(Math.random() * phoneNumbers.length)];
                    const customer = mockCustomers[randomPhone];
                    
                    const mockCall = {
                      callId: `test_${Date.now()}`,
                      phoneNumber: randomPhone,
                      callTime: new Date().toISOString(),
                      callType: 'Incoming',
                      callerName: customer.name,
                      customer: customer
                    };
                    setIncomingCalls(prev => [...prev, mockCall]);
                  }}
                >
                  🔔 Simulate Incoming Call
                </button>
                <button className="w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 transition-colors text-sm font-medium">
                  🔍 Search Customer
                </button>
                <button className="w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 transition-colors text-sm font-medium">
                  📋 Call History
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.7;
          }
        }
      `}</style>
    </div>
  );
}

export default App;