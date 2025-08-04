import axios, { AxiosInstance, AxiosResponse } from 'axios'
import { toast } from 'react-hot-toast'

// Types
export interface Customer {
  id: number
  name: string
  phoneNumber: string
  email: string
  address?: string
  accountType?: string
  customerStatus?: string
  createdDate: string
  lastContactDate?: string
  notes?: string
  recentCalls: CallLog[]
}

export interface CallLog {
  id: number
  callStartTime: string
  callEndTime?: string
  callStatus: string
  callType?: string
  duration?: number
  notes?: string
  agentName?: string
  accentConversionUsed: boolean
}

export interface IncomingCall {
  callId: string
  phoneNumber: string
  callTime: string
  callType: string
  callerName?: string
  customer?: Customer
}

export interface CallResponse {
  success: boolean
  message: string
  customer?: Customer
  callId?: string
}

export interface VoiceModulationRequest {
  callId: string
  audioData: ArrayBuffer
  sourceAccent: string
  targetAccent: string
  sampleRate: number
}

export interface VoiceModulationResponse {
  success: boolean
  modulatedAudio: ArrayBuffer
  message: string
}

export interface ApiError {
  message: string
  status?: number
  details?: any
}

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000'

class ApiService {
  private client: AxiosInstance

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`)
        return config
      },
      (error) => {
        console.error('API Request Error:', error)
        return Promise.reject(error)
      }
    )

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        console.log(`API Response: ${response.status} ${response.config.url}`)
        return response
      },
      (error) => {
        console.error('API Response Error:', error)
        
        const apiError: ApiError = {
          message: error.response?.data?.message || error.message || 'An error occurred',
          status: error.response?.status,
          details: error.response?.data,
        }

        // Show error toast for user-facing errors
        if (error.response?.status >= 400) {
          toast.error(apiError.message)
        }

        return Promise.reject(apiError)
      }
    )
  }

  // Health Check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    const response = await this.client.get('/health')
    return response.data
  }

  // Test Endpoints
  async testDatabase(): Promise<{ customerCount: number; callCount: number }> {
    const response = await this.client.get('/test/database')
    return response.data
  }

  async testVoiceModulation(): Promise<{ voiceModulationAvailable: boolean }> {
    const response = await this.client.get('/test/voice-modulation')
    return response.data
  }

  // Customer Operations
  async getCustomerByPhone(phoneNumber: string): Promise<Customer | null> {
    try {
      const response = await this.client.get(`/api/customer/phone/${encodeURIComponent(phoneNumber)}`)
      return response.data
    } catch (error: any) {
      if (error.status === 404) {
        return null
      }
      throw error
    }
  }

  async getCustomerById(id: number): Promise<Customer | null> {
    try {
      const response = await this.client.get(`/api/customer/${id}`)
      return response.data
    } catch (error: any) {
      if (error.status === 404) {
        return null
      }
      throw error
    }
  }

  async searchCustomers(searchTerm: string): Promise<Customer[]> {
    const response = await this.client.get(`/api/customer/search`, {
      params: { searchTerm }
    })
    return response.data
  }

  async createCustomer(customer: Partial<Customer>): Promise<Customer> {
    const response = await this.client.post('/api/customer', customer)
    return response.data
  }

  async updateCustomer(id: number, customer: Partial<Customer>): Promise<Customer> {
    const response = await this.client.put(`/api/customer/${id}`, customer)
    return response.data
  }

  async deleteCustomer(id: number): Promise<boolean> {
    const response = await this.client.delete(`/api/customer/${id}`)
    return response.data
  }

  // Call Operations
  async processIncomingCall(incomingCall: IncomingCall): Promise<CallResponse> {
    const response = await this.client.post('/api/call/incoming', incomingCall)
    return response.data
  }

  async startCall(callId: string, customerId: number, agentName: string): Promise<boolean> {
    const response = await this.client.post(`/api/call/${callId}/start`, {
      customerId,
      agentName
    })
    return response.data
  }

  async endCall(callId: string, notes?: string): Promise<boolean> {
    const response = await this.client.post(`/api/call/${callId}/end`, {
      notes
    })
    return response.data
  }

  async getCall(callId: string): Promise<CallLog | null> {
    try {
      const response = await this.client.get(`/api/call/${callId}`)
      return response.data
    } catch (error: any) {
      if (error.status === 404) {
        return null
      }
      throw error
    }
  }

  async getActiveCalls(): Promise<CallLog[]> {
    const response = await this.client.get('/api/call/active')
    return response.data
  }

  async updateCallNotes(callId: string, notes: string): Promise<boolean> {
    const response = await this.client.post(`/api/call/${callId}/notes`, {
      notes
    })
    return response.data
  }

  async getCustomerCallHistory(customerId: number): Promise<CallLog[]> {
    const response = await this.client.get(`/api/customer/${customerId}/call-history`)
    return response.data
  }

  // Voice Modulation Operations
  async startVoiceModulation(
    callId: string, 
    sourceAccent: string = 'Indian', 
    targetAccent: string = 'American'
  ): Promise<boolean> {
    const response = await this.client.post(`/api/call/${callId}/voice-modulation/start`, {
      sourceAccent,
      targetAccent
    })
    return response.data
  }

  async stopVoiceModulation(callId: string): Promise<boolean> {
    const response = await this.client.post(`/api/call/${callId}/voice-modulation/stop`)
    return response.data
  }

  async convertVoice(request: VoiceModulationRequest): Promise<VoiceModulationResponse> {
    const response = await this.client.post('/api/call/voice-modulation/convert', request, {
      headers: {
        'Content-Type': 'application/json',
      },
      responseType: 'json'
    })
    return response.data
  }

  // Simulation/Testing
  async simulateIncomingCall(phoneNumber: string, callerName?: string): Promise<CallResponse> {
    const response = await this.client.post('/api/call/simulate-incoming', {
      phoneNumber,
      callerName
    })
    return response.data
  }
}

// Create singleton instance
export const apiService = new ApiService()

// Export for use in components
export default apiService