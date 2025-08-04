import * as signalR from '@microsoft/signalr'
import { toast } from 'react-hot-toast'
import { Customer, IncomingCall } from './api'

export interface SignalREvents {
  incomingCall: (data: IncomingCallData) => void
  callStarted: (data: { callId: string; agentName: string }) => void
  callEnded: (data: { callId: string }) => void
  callStatusUpdated: (data: { callId: string; status: string }) => void
  voiceModulationStatus: (data: { callId: string; isActive: boolean }) => void
  audioData: (audioData: ArrayBuffer) => void
  connectionStatus: (status: 'connected' | 'disconnected' | 'reconnecting' | 'failed') => void
}

export interface IncomingCallData {
  callId: string
  phoneNumber: string
  callTime: string
  callerName?: string
  customer?: Customer
}

export type SignalREventName = keyof SignalREvents

class SignalRService {
  private connection: signalR.HubConnection | null = null
  private listeners: Map<string, Function[]> = new Map()
  private isConnecting = false
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5

  private readonly hubUrl: string

  constructor() {
    this.hubUrl = `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/callHub`
  }

  async start(): Promise<void> {
    if (this.connection && this.connection.state === signalR.HubConnectionState.Connected) {
      console.log('SignalR: Already connected')
      return
    }

    if (this.isConnecting) {
      console.log('SignalR: Connection attempt already in progress')
      return
    }

    this.isConnecting = true

    try {
      this.connection = new signalR.HubConnectionBuilder()
        .withUrl(this.hubUrl, {
          withCredentials: false,
          transport: signalR.HttpTransportType.WebSockets | signalR.HttpTransportType.LongPolling,
        })
        .withAutomaticReconnect({
          nextRetryDelayInMilliseconds: (retryContext) => {
            if (retryContext.previousRetryCount < 3) {
              return Math.random() * 10000
            } else {
              return null // Stop retrying
            }
          }
        })
        .configureLogging(signalR.LogLevel.Information)
        .build()

      this.setupConnectionEvents()
      this.setupHubEvents()

      await this.connection.start()
      console.log('SignalR: Connected successfully')
      this.notifyListeners('connectionStatus', 'connected')
      this.reconnectAttempts = 0
      toast.success('Connected to support system')
    } catch (error) {
      console.error('SignalR: Failed to connect', error)
      this.notifyListeners('connectionStatus', 'failed')
      toast.error('Failed to connect to support system')
      throw error
    } finally {
      this.isConnecting = false
    }
  }

  async stop(): Promise<void> {
    if (this.connection) {
      try {
        await this.connection.stop()
        console.log('SignalR: Disconnected')
        this.notifyListeners('connectionStatus', 'disconnected')
      } catch (error) {
        console.error('SignalR: Error during disconnect', error)
      } finally {
        this.connection = null
      }
    }
  }

  private setupConnectionEvents(): void {
    if (!this.connection) return

    this.connection.onreconnecting(() => {
      console.log('SignalR: Attempting to reconnect...')
      this.notifyListeners('connectionStatus', 'reconnecting')
      this.reconnectAttempts++
      
      if (this.reconnectAttempts <= this.maxReconnectAttempts) {
        toast.loading('Reconnecting to support system...', { id: 'reconnecting' })
      }
    })

    this.connection.onreconnected(() => {
      console.log('SignalR: Reconnected successfully')
      this.notifyListeners('connectionStatus', 'connected')
      this.reconnectAttempts = 0
      toast.dismiss('reconnecting')
      toast.success('Reconnected to support system')
    })

    this.connection.onclose((error) => {
      console.log('SignalR: Connection closed', error)
      this.notifyListeners('connectionStatus', 'disconnected')
      toast.dismiss('reconnecting')
      
      if (error) {
        toast.error('Connection to support system lost')
      }
    })
  }

  private setupHubEvents(): void {
    if (!this.connection) return

    // Incoming call notification
    this.connection.on('IncomingCall', (data: IncomingCallData) => {
      console.log('SignalR: Incoming call received:', data)
      this.notifyListeners('incomingCall', data)
      
      // Show notification toast
      toast.success(`Incoming call from ${data.callerName || data.phoneNumber}`, {
        duration: 5000,
        icon: '📞',
      })
    })

    // Call started
    this.connection.on('CallStarted', (callId: string, agentName: string) => {
      console.log('SignalR: Call started:', callId, agentName)
      this.notifyListeners('callStarted', { callId, agentName })
    })

    // Call ended
    this.connection.on('CallEnded', (callId: string) => {
      console.log('SignalR: Call ended:', callId)
      this.notifyListeners('callEnded', { callId })
    })

    // Call status updated
    this.connection.on('CallStatusUpdated', (callId: string, status: string) => {
      console.log('SignalR: Call status updated:', callId, status)
      this.notifyListeners('callStatusUpdated', { callId, status })
    })

    // Voice modulation status
    this.connection.on('VoiceModulationStatus', (callId: string, isActive: boolean) => {
      console.log('SignalR: Voice modulation status:', callId, isActive)
      this.notifyListeners('voiceModulationStatus', { callId, isActive })
      
      toast.success(
        `Voice modulation ${isActive ? 'enabled' : 'disabled'}`,
        { icon: isActive ? '🗣️' : '🔇' }
      )
    })

    // Audio data
    this.connection.on('ReceiveAudioData', (audioData: ArrayBuffer) => {
      this.notifyListeners('audioData', audioData)
    })
  }

  // Hub method calls
  async joinAgentGroup(agentId: string): Promise<void> {
    if (!this.isConnected) {
      throw new Error('SignalR connection not established')
    }

    try {
      await this.connection!.invoke('JoinAgentGroup', agentId)
      console.log('SignalR: Joined agent group:', agentId)
    } catch (error) {
      console.error('SignalR: Failed to join agent group:', error)
      throw error
    }
  }

  async leaveAgentGroup(agentId: string): Promise<void> {
    if (!this.isConnected) return

    try {
      await this.connection!.invoke('LeaveAgentGroup', agentId)
      console.log('SignalR: Left agent group:', agentId)
    } catch (error) {
      console.error('SignalR: Failed to leave agent group:', error)
    }
  }

  async joinCallGroup(callId: string): Promise<void> {
    if (!this.isConnected) {
      throw new Error('SignalR connection not established')
    }

    try {
      await this.connection!.invoke('JoinCallGroup', callId)
      console.log('SignalR: Joined call group:', callId)
    } catch (error) {
      console.error('SignalR: Failed to join call group:', error)
      throw error
    }
  }

  async leaveCallGroup(callId: string): Promise<void> {
    if (!this.isConnected) return

    try {
      await this.connection!.invoke('LeaveCallGroup', callId)
      console.log('SignalR: Left call group:', callId)
    } catch (error) {
      console.error('SignalR: Failed to leave call group:', error)
    }
  }

  async sendAudioData(callId: string, audioData: ArrayBuffer): Promise<void> {
    if (!this.isConnected) {
      throw new Error('SignalR connection not established')
    }

    try {
      await this.connection!.invoke('SendAudioData', callId, audioData)
    } catch (error) {
      console.error('SignalR: Failed to send audio data:', error)
      throw error
    }
  }

  async updateCallStatus(callId: string, status: string): Promise<void> {
    if (!this.isConnected) return

    try {
      await this.connection!.invoke('UpdateCallStatus', callId, status)
    } catch (error) {
      console.error('SignalR: Failed to update call status:', error)
    }
  }

  // Event listener management
  on<T extends SignalREventName>(event: T, callback: SignalREvents[T]): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event)!.push(callback as Function)
  }

  off<T extends SignalREventName>(event: T, callback: SignalREvents[T]): void {
    const eventListeners = this.listeners.get(event)
    if (eventListeners) {
      const index = eventListeners.indexOf(callback as Function)
      if (index > -1) {
        eventListeners.splice(index, 1)
      }
    }
  }

  private notifyListeners(event: string, data: any): void {
    const eventListeners = this.listeners.get(event)
    if (eventListeners) {
      eventListeners.forEach(callback => {
        try {
          callback(data)
        } catch (error) {
          console.error('SignalR: Error in event listener:', error)
        }
      })
    }
  }

  // Connection state getters
  get connectionState(): signalR.HubConnectionState {
    return this.connection?.state ?? signalR.HubConnectionState.Disconnected
  }

  get isConnected(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connected
  }

  get isConnecting(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connecting
  }

  get isReconnecting(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Reconnecting
  }
}

// Create singleton instance
export const signalRService = new SignalRService()

// Export for use in components
export default signalRService