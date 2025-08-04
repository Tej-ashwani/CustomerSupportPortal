using Microsoft.AspNetCore.SignalR;
using CustomerSupportPortal.API.DTOs;

namespace CustomerSupportPortal.API.Hubs
{
    public class CallHub : Hub
    {
        private readonly ILogger<CallHub> _logger;

        public CallHub(ILogger<CallHub> logger)
        {
            _logger = logger;
        }

        public async Task JoinAgentGroup(string agentId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"Agent_{agentId}");
            _logger.LogInformation("Agent {AgentId} joined with connection {ConnectionId}", agentId, Context.ConnectionId);
        }

        public async Task LeaveAgentGroup(string agentId)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"Agent_{agentId}");
            _logger.LogInformation("Agent {AgentId} left with connection {ConnectionId}", agentId, Context.ConnectionId);
        }

        public async Task JoinCallGroup(string callId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"Call_{callId}");
            _logger.LogInformation("Connection {ConnectionId} joined call {CallId}", Context.ConnectionId, callId);
        }

        public async Task LeaveCallGroup(string callId)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"Call_{callId}");
            _logger.LogInformation("Connection {ConnectionId} left call {CallId}", Context.ConnectionId, callId);
        }

        public async Task SendAudioData(string callId, byte[] audioData)
        {
            // Broadcast audio data to all participants in the call
            await Clients.Group($"Call_{callId}").SendAsync("ReceiveAudioData", audioData);
        }

        public async Task UpdateCallStatus(string callId, string status)
        {
            await Clients.Group($"Call_{callId}").SendAsync("CallStatusUpdated", callId, status);
            _logger.LogInformation("Call {CallId} status updated to {Status}", callId, status);
        }

        public override async Task OnConnectedAsync()
        {
            _logger.LogInformation("Client connected: {ConnectionId}", Context.ConnectionId);
            await base.OnConnectedAsync();
        }

        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            _logger.LogInformation("Client disconnected: {ConnectionId}", Context.ConnectionId);
            await base.OnDisconnectedAsync(exception);
        }
    }

    // Extension class for sending notifications from services
    public static class CallHubExtensions
    {
        public static async Task NotifyIncomingCall(this IHubContext<CallHub> hubContext, IncomingCallDto incomingCall, CustomerInfoDto? customer)
        {
            await hubContext.Clients.All.SendAsync("IncomingCall", new
            {
                CallId = incomingCall.CallId,
                PhoneNumber = incomingCall.PhoneNumber,
                CallTime = incomingCall.CallTime,
                CallerName = incomingCall.CallerName,
                Customer = customer
            });
        }

        public static async Task NotifyCallEnded(this IHubContext<CallHub> hubContext, string callId)
        {
            await hubContext.Clients.Group($"Call_{callId}").SendAsync("CallEnded", callId);
        }

        public static async Task NotifyVoiceModulationStatus(this IHubContext<CallHub> hubContext, string callId, bool isActive)
        {
            await hubContext.Clients.Group($"Call_{callId}").SendAsync("VoiceModulationStatus", callId, isActive);
        }
    }
}