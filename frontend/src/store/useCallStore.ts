import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { Customer, CallLog, IncomingCall } from '../services/api'

export interface CallState {
  callId: string
  customer: Customer
  status: 'incoming' | 'active' | 'completed' | 'missed'
  startTime: Date
  endTime?: Date
  agentName?: string
  voiceModulationActive: boolean
  notes: string
  isMuted: boolean
}

interface CallStore {
  // State
  currentCall: CallState | null
  incomingCalls: IncomingCall[]
  callHistory: CallLog[]
  isConnected: boolean
  agentName: string
  loading: boolean
  error: string | null

  // Actions
  setCurrentCall: (call: CallState | null) => void
  addIncomingCall: (call: IncomingCall) => void
  removeIncomingCall: (callId: string) => void
  clearIncomingCalls: () => void
  updateCallStatus: (status: CallState['status']) => void
  toggleVoiceModulation: () => void
  toggleMute: () => void
  updateCallNotes: (notes: string) => void
  setCallHistory: (history: CallLog[]) => void
  setConnectionStatus: (connected: boolean) => void
  setAgentName: (name: string) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  
  // Call management
  startCall: (incomingCall: IncomingCall, agentName: string) => void
  endCall: () => void
  
  // Reset
  reset: () => void
}

const initialState = {
  currentCall: null,
  incomingCalls: [],
  callHistory: [],
  isConnected: false,
  agentName: 'Agent',
  loading: false,
  error: null,
}

export const useCallStore = create<CallStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      setCurrentCall: (call) => set({ currentCall: call }),

      addIncomingCall: (call) => 
        set((state) => ({
          incomingCalls: [...state.incomingCalls, call]
        })),

      removeIncomingCall: (callId) =>
        set((state) => ({
          incomingCalls: state.incomingCalls.filter(call => call.callId !== callId)
        })),

      clearIncomingCalls: () => set({ incomingCalls: [] }),

      updateCallStatus: (status) =>
        set((state) => ({
          currentCall: state.currentCall 
            ? { ...state.currentCall, status }
            : null
        })),

      toggleVoiceModulation: () =>
        set((state) => ({
          currentCall: state.currentCall
            ? { ...state.currentCall, voiceModulationActive: !state.currentCall.voiceModulationActive }
            : null
        })),

      toggleMute: () =>
        set((state) => ({
          currentCall: state.currentCall
            ? { ...state.currentCall, isMuted: !state.currentCall.isMuted }
            : null
        })),

      updateCallNotes: (notes) =>
        set((state) => ({
          currentCall: state.currentCall
            ? { ...state.currentCall, notes }
            : null
        })),

      setCallHistory: (history) => set({ callHistory: history }),
      setConnectionStatus: (connected) => set({ isConnected: connected }),
      setAgentName: (name) => set({ agentName: name }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),

      startCall: (incomingCall, agentName) => {
        if (!incomingCall.customer) return

        const callState: CallState = {
          callId: incomingCall.callId,
          customer: incomingCall.customer,
          status: 'active',
          startTime: new Date(),
          agentName,
          voiceModulationActive: false,
          notes: '',
          isMuted: false,
        }

        set((state) => ({
          currentCall: callState,
          incomingCalls: state.incomingCalls.filter(call => call.callId !== incomingCall.callId)
        }))
      },

      endCall: () => {
        const { currentCall } = get()
        if (currentCall) {
          const endedCall: CallState = {
            ...currentCall,
            status: 'completed',
            endTime: new Date(),
          }

          set({ currentCall: endedCall })

          // Clear current call after a brief delay to show completion
          setTimeout(() => {
            set({ currentCall: null })
          }, 2000)
        }
      },

      reset: () => set(initialState),
    }),
    {
      name: 'call-store',
    }
  )
)