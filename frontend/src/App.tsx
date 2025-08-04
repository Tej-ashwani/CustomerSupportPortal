import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import { 
  Phone, 
  PhoneCall, 
  PhoneOff, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX,
  Settings,
  Users,
  Clock,
  Activity,
  Zap
} from 'lucide-react'

// Components
import { Button } from './components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card'
import { Badge } from './components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from './components/ui/avatar'

// Services
import { useCallStore } from './store/useCallStore'
import apiService from './services/api'
import signalRService from './services/signalr'

// Utils
import { formatDuration, formatDateTime, getInitials, cn } from './lib/utils'

// Types
import { IncomingCall } from './services/api'

import './App.css'

function App() {
  const {
    currentCall,
    incomingCalls,
    isConnected,
    agentName,
    loading,
    error,
    addIncomingCall,
    removeIncomingCall,
    startCall,
    endCall,
    toggleVoiceModulation,
    toggleMute,
    setConnectionStatus,
    setAgentName,
    setLoading,
    setError
  } = useCallStore()

  const [callDuration, setCallDuration] = useState(0)
  const [systemStats, setSystemStats] = useState({
    activeCallsCount: 0,
    voiceModulationAvailable: false
  })

  // Initialize services
  useEffect(() => {
    const initializeServices = async () => {
      setLoading(true)
      try {
        // Start SignalR connection
        await signalRService.start()
        await signalRService.joinAgentGroup('agent-1')
        
        // Test API connection
        const health = await apiService.healthCheck()
        console.log('API Health:', health)
        
        // Get system stats
        const voiceTest = await apiService.testVoiceModulation()
        setSystemStats(prev => ({
          ...prev,
          voiceModulationAvailable: voiceTest.voiceModulationAvailable
        }))
        
        setConnectionStatus(true)
        setAgentName('Agent Smith')
      } catch (error) {
        console.error('Failed to initialize services:', error)
        setError('Failed to connect to support system')
        setConnectionStatus(false)
      } finally {
        setLoading(false)
      }
    }

    initializeServices()

    // Setup SignalR event listeners
    signalRService.on('incomingCall', (data) => {
      addIncomingCall({
        callId: data.callId,
        phoneNumber: data.phoneNumber,
        callTime: data.callTime,
        callType: 'Incoming',
        callerName: data.callerName,
        customer: data.customer
      })
    })

    signalRService.on('connectionStatus', (status) => {
      setConnectionStatus(status === 'connected')
    })

    // Cleanup
    return () => {
      signalRService.stop()
    }
  }, [])

  // Call duration timer
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (currentCall && currentCall.status === 'active') {
      interval = setInterval(() => {
        const duration = Math.floor((Date.now() - currentCall.startTime.getTime()) / 1000)
        setCallDuration(duration)
      }, 1000)
    } else {
      setCallDuration(0)
    }
    return () => clearInterval(interval)
  }, [currentCall])

  // Simulate incoming calls for demo
  useEffect(() => {
    const simulateCall = async () => {
      try {
        const phoneNumbers = ['+1234567890', '+1555123456', '+1987654321']
        const randomPhone = phoneNumbers[Math.floor(Math.random() * phoneNumbers.length)]
        await apiService.simulateIncomingCall(randomPhone)
      } catch (error) {
        console.error('Failed to simulate call:', error)
      }
    }

    // First call after 5 seconds, then every 45 seconds
    const firstCallTimeout = setTimeout(simulateCall, 5000)
    const interval = setInterval(simulateCall, 45000)

    return () => {
      clearTimeout(firstCallTimeout)
      clearInterval(interval)
    }
  }, [])

  const handleAnswerCall = async (incomingCall: IncomingCall) => {
    if (!incomingCall.customer) return

    try {
      setLoading(true)
      await apiService.startCall(incomingCall.callId, incomingCall.customer.id, agentName)
      await signalRService.joinCallGroup(incomingCall.callId)
      startCall(incomingCall, agentName)
    } catch (error) {
      console.error('Failed to start call:', error)
      setError('Failed to start call')
    } finally {
      setLoading(false)
    }
  }

  const handleRejectCall = async (callId: string) => {
    try {
      await apiService.endCall(callId, 'Call rejected')
      removeIncomingCall(callId)
    } catch (error) {
      console.error('Failed to reject call:', error)
    }
  }

  const handleEndCall = async () => {
    if (!currentCall) return

    try {
      setLoading(true)
      await apiService.endCall(currentCall.callId, currentCall.notes)
      await signalRService.leaveCallGroup(currentCall.callId)
      endCall()
    } catch (error) {
      console.error('Failed to end call:', error)
      setError('Failed to end call')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleVoiceModulation = async () => {
    if (!currentCall) return

    try {
      if (currentCall.voiceModulationActive) {
        await apiService.stopVoiceModulation(currentCall.callId)
      } else {
        await apiService.startVoiceModulation(currentCall.callId)
      }
      toggleVoiceModulation()
    } catch (error) {
      console.error('Failed to toggle voice modulation:', error)
      setError('Failed to toggle voice modulation')
    }
  }

  const handleSimulateCall = async () => {
    try {
      const phoneNumbers = ['+1234567890', '+1555123456']
      const randomPhone = phoneNumbers[Math.floor(Math.random() * phoneNumbers.length)]
      await apiService.simulateIncomingCall(randomPhone)
    } catch (error) {
      console.error('Failed to simulate call:', error)
    }
  }

  if (loading && !currentCall && incomingCalls.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-700">Connecting to Support System...</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Toaster position="top-right" />
      
      {/* Header */}
      <motion.header 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white/80 backdrop-blur-md border-b border-white/20 shadow-lg"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <motion.div 
              className="flex items-center"
              whileHover={{ scale: 1.05 }}
            >
              <div className="h-10 w-10 bg-gradient-to-r from-primary-600 to-primary-800 rounded-xl flex items-center justify-center mr-3 shadow-lg">
                <Phone className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Customer Support Portal
              </h1>
            </motion.div>
            
            <div className="flex items-center space-x-4">
              <Badge 
                variant={isConnected ? "success" : "danger"}
                className="flex items-center gap-2"
              >
                <div className={cn(
                  "w-2 h-2 rounded-full animate-pulse",
                  isConnected ? "bg-success-500" : "bg-danger-500"
                )} />
                {isConnected ? 'Connected' : 'Disconnected'}
              </Badge>
              
              <div className="flex items-center space-x-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs">
                    {getInitials(agentName)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-gray-700">{agentName}</span>
              </div>
              
              <Button variant="ghost" size="icon">
                <Settings className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </motion.header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Main Call Area */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {currentCall ? (
                <motion.div
                  key="active-call"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className="bg-white/70 backdrop-blur-lg border-white/20 shadow-xl">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-3">
                          <div className="h-3 w-3 bg-success-500 rounded-full animate-pulse" />
                          Active Call
                        </CardTitle>
                        <div className="flex items-center space-x-3">
                          <Badge variant="active" className="text-sm">
                            <Clock className="h-3 w-3 mr-1" />
                            {formatDuration(callDuration)}
                          </Badge>
                          <Badge variant={currentCall.status === 'active' ? 'success' : 'secondary'}>
                            {currentCall.status.toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="space-y-6">
                      {/* Customer Information */}
                      <motion.div 
                        className="bg-gradient-to-r from-blue-50/80 to-indigo-50/80 backdrop-blur-sm rounded-xl p-6 border border-white/20"
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-4">
                            <Avatar className="h-16 w-16 border-4 border-white shadow-lg">
                              <AvatarFallback className="text-lg font-bold bg-gradient-to-br from-primary-500 to-primary-700">
                                {getInitials(currentCall.customer.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h3 className="text-2xl font-bold text-gray-900">
                                {currentCall.customer.name}
                              </h3>
                              <p className="text-gray-600">{currentCall.customer.phoneNumber}</p>
                              <Badge variant={currentCall.customer.accountType === 'Premium' ? 'premium' : 'standard'}>
                                {currentCall.customer.accountType}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium text-gray-600">Email</label>
                            <p className="font-medium text-gray-900">{currentCall.customer.email}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Status</label>
                            <p className="font-medium text-gray-900">{currentCall.customer.customerStatus}</p>
                          </div>
                          {currentCall.customer.address && (
                            <div className="md:col-span-2">
                              <label className="text-sm font-medium text-gray-600">Address</label>
                              <p className="font-medium text-gray-900">{currentCall.customer.address}</p>
                            </div>
                          )}
                          {currentCall.customer.notes && (
                            <div className="md:col-span-2">
                              <label className="text-sm font-medium text-gray-600">Notes</label>
                              <p className="font-medium text-gray-900">{currentCall.customer.notes}</p>
                            </div>
                          )}
                        </div>
                      </motion.div>

                      {/* Call Controls */}
                      {currentCall.status === 'active' && (
                        <motion.div 
                          className="flex items-center justify-center space-x-6"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 }}
                        >
                          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                            <Button
                              variant={currentCall.isMuted ? "danger" : "outline"}
                              size="lg"
                              onClick={toggleMute}
                              className="h-14 w-14 rounded-full"
                            >
                              {currentCall.isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
                            </Button>
                          </motion.div>
                          
                          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            <Button
                              variant={currentCall.voiceModulationActive ? "success" : "outline"}
                              size="xl"
                              onClick={handleToggleVoiceModulation}
                              className={cn(
                                "px-8 py-4 font-semibold transition-all duration-300",
                                currentCall.voiceModulationActive && "animate-glow shadow-lg"
                              )}
                            >
                              <Zap className="h-5 w-5 mr-2" />
                              {currentCall.voiceModulationActive 
                                ? 'Indian → American (ON)' 
                                : 'Accent Conversion (OFF)'
                              }
                            </Button>
                          </motion.div>
                          
                          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                            <Button
                              variant="danger"
                              size="lg"
                              onClick={handleEndCall}
                              className="h-14 w-14 rounded-full"
                              loading={loading}
                            >
                              <PhoneOff className="h-6 w-6" />
                            </Button>
                          </motion.div>
                        </motion.div>
                      )}

                      {/* Call History */}
                      {currentCall.customer.recentCalls.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.4 }}
                        >
                          <h4 className="text-lg font-semibold text-gray-900 mb-4">Recent Call History</h4>
                          <div className="space-y-3">
                            {currentCall.customer.recentCalls.map((call, index) => (
                              <motion.div
                                key={call.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 * index }}
                                className="flex items-center justify-between p-4 bg-white/60 backdrop-blur-sm rounded-lg border border-white/20"
                              >
                                <div>
                                  <div className="font-medium text-gray-900">
                                    {formatDateTime(call.callStartTime)} - {call.callType}
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    Agent: {call.agentName} • Duration: {Math.floor((call.duration || 0) / 60)}m {(call.duration || 0) % 60}s
                                  </div>
                                  {call.notes && (
                                    <div className="text-sm text-gray-600 mt-1">{call.notes}</div>
                                  )}
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Badge variant={call.callStatus === 'Completed' ? 'success' : 'secondary'}>
                                    {call.callStatus}
                                  </Badge>
                                  {call.accentConversionUsed && (
                                    <Badge variant="default">
                                      <Zap className="h-3 w-3 mr-1" />
                                      Voice Converted
                                    </Badge>
                                  )}
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ) : (
                <motion.div
                  key="no-call"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className="bg-white/70 backdrop-blur-lg border-white/20 shadow-xl">
                    <CardContent className="text-center py-16">
                      <motion.div
                        animate={{ 
                          scale: [1, 1.1, 1],
                          rotate: [0, 5, -5, 0]
                        }}
                        transition={{ 
                          duration: 2,
                          repeat: Infinity,
                          repeatType: "reverse"
                        }}
                      >
                        <Phone className="h-24 w-24 text-gray-400 mx-auto mb-6" />
                      </motion.div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">No Active Call</h2>
                      <p className="text-gray-600 mb-8">Customer information will appear here when a call comes in</p>
                      <Button onClick={handleSimulateCall} variant="gradient" size="lg">
                        <PhoneCall className="h-5 w-5 mr-2" />
                        Simulate Incoming Call
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Incoming Calls */}
            <Card className="bg-white/70 backdrop-blur-lg border-white/20 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PhoneCall className="h-5 w-5 text-primary-600" />
                  Incoming Calls
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AnimatePresence>
                  {incomingCalls.length > 0 ? (
                    <div className="space-y-4">
                      {incomingCalls.map((call, index) => (
                        <motion.div
                          key={call.callId}
                          initial={{ opacity: 0, x: 100, scale: 0.8 }}
                          animate={{ 
                            opacity: 1, 
                            x: 0, 
                            scale: 1,
                            boxShadow: [
                              "0 0 0 0 rgba(34, 197, 94, 0.7)",
                              "0 0 0 10px rgba(34, 197, 94, 0)",
                              "0 0 0 0 rgba(34, 197, 94, 0)"
                            ]
                          }}
                          exit={{ opacity: 0, x: 100, scale: 0.8 }}
                          transition={{ 
                            duration: 0.5,
                            delay: index * 0.1,
                            boxShadow: {
                              duration: 2,
                              repeat: Infinity
                            }
                          }}
                          className="p-4 bg-gradient-to-r from-success-50 to-emerald-50 border-2 border-success-200 rounded-xl"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <motion.div
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 1, repeat: Infinity }}
                              >
                                <PhoneCall className="h-6 w-6 text-success-600" />
                              </motion.div>
                              <div>
                                <div className="font-semibold text-gray-900">
                                  {call.callerName || 'Unknown Caller'}
                                </div>
                                <div className="text-sm text-gray-600">{call.phoneNumber}</div>
                              </div>
                            </div>
                          </div>
                          
                          {call.customer && (
                            <div className="mb-4 p-3 bg-white/80 rounded-lg border border-white/40">
                              <div className="flex items-center justify-between">
                                <div>
                                  <div className="font-medium text-gray-900">{call.customer.name}</div>
                                  <div className="text-sm text-gray-600">
                                    {call.customer.accountType} • {call.customer.customerStatus}
                                  </div>
                                </div>
                                <Avatar className="h-10 w-10">
                                  <AvatarFallback className="text-sm">
                                    {getInitials(call.customer.name)}
                                  </AvatarFallback>
                                </Avatar>
                              </div>
                            </div>
                          )}
                          
                          <div className="flex space-x-2">
                            <Button
                              onClick={() => handleAnswerCall(call)}
                              variant="success"
                              size="sm"
                              className="flex-1"
                              disabled={!!currentCall || loading}
                              loading={loading}
                            >
                              Answer
                            </Button>
                            <Button
                              onClick={() => handleRejectCall(call.callId)}
                              variant="danger"
                              size="sm"
                              className="flex-1"
                            >
                              Decline
                            </Button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <motion.div 
                      className="text-center py-8 text-gray-500"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <PhoneCall className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                      <p>No incoming calls</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>

            {/* System Status */}
            <Card className="bg-white/70 backdrop-blur-lg border-white/20 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary-600" />
                  System Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Connection</span>
                  <Badge variant={isConnected ? "success" : "danger"}>
                    {isConnected ? 'Connected' : 'Disconnected'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Voice Modulation</span>
                  <Badge variant={systemStats.voiceModulationAvailable ? "success" : "danger"}>
                    {systemStats.voiceModulationAvailable ? 'Available' : 'Unavailable'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Active Calls</span>
                  <Badge variant="default">
                    {currentCall ? 1 : 0}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="bg-white/70 backdrop-blur-lg border-white/20 shadow-xl">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  onClick={handleSimulateCall}
                  variant="gradient"
                  className="w-full"
                >
                  <PhoneCall className="h-4 w-4 mr-2" />
                  Simulate Call
                </Button>
                <Button variant="outline" className="w-full">
                  <Users className="h-4 w-4 mr-2" />
                  Search Customer
                </Button>
                <Button variant="outline" className="w-full">
                  <Clock className="h-4 w-4 mr-2" />
                  Call History
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-4 right-4 bg-danger-600 text-white p-4 rounded-lg shadow-lg"
          >
            <p>{error}</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setError(null)}
              className="mt-2 text-white hover:bg-white/20"
            >
              Dismiss
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App