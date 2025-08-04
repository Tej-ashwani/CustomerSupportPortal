using CustomerSupportPortal.API.DTOs;
using CustomerSupportPortal.API.Models;

namespace CustomerSupportPortal.API.Services
{
    public interface ICallService
    {
        Task<CallResponseDto> ProcessIncomingCallAsync(IncomingCallDto incomingCall);
        Task<bool> StartCallAsync(string callId, int customerId, string agentName);
        Task<bool> EndCallAsync(string callId, string? notes = null);
        Task<CallLog?> GetCallByIdAsync(string callId);
        Task<List<CallLog>> GetCallHistoryAsync(int customerId);
        Task<bool> UpdateCallNotesAsync(string callId, string notes);
        Task<List<CallLog>> GetActiveCallsAsync();
    }
}