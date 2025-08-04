using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using CustomerSupportPortal.API.DTOs;
using CustomerSupportPortal.API.Services;
using CustomerSupportPortal.API.Hubs;

namespace CustomerSupportPortal.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CallController : ControllerBase
    {
        private readonly ICallService _callService;
        private readonly IVoiceModulationService _voiceModulationService;
        private readonly IHubContext<CallHub> _hubContext;
        private readonly ILogger<CallController> _logger;

        public CallController(
            ICallService callService,
            IVoiceModulationService voiceModulationService,
            IHubContext<CallHub> hubContext,
            ILogger<CallController> logger)
        {
            _callService = callService;
            _voiceModulationService = voiceModulationService;
            _hubContext = hubContext;
            _logger = logger;
        }

        [HttpPost("incoming")]
        public async Task<ActionResult<CallResponseDto>> ProcessIncomingCall([FromBody] IncomingCallDto incomingCall)
        {
            try
            {
                _logger.LogInformation("Processing incoming call from {PhoneNumber}", incomingCall.PhoneNumber);

                var response = await _callService.ProcessIncomingCallAsync(incomingCall);

                if (response.Success)
                {
                    // Notify all connected clients about the incoming call
                    await _hubContext.NotifyIncomingCall(incomingCall, response.Customer);
                    _logger.LogInformation("Incoming call notification sent for call {CallId}", incomingCall.CallId);
                }

                return Ok(response);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error processing incoming call from {PhoneNumber}", incomingCall.PhoneNumber);
                return StatusCode(500, new CallResponseDto
                {
                    Success = false,
                    Message = "Internal server error processing incoming call"
                });
            }
        }

        [HttpPost("{callId}/start")]
        public async Task<ActionResult<bool>> StartCall(string callId, [FromBody] StartCallRequest request)
        {
            try
            {
                var success = await _callService.StartCallAsync(callId, request.CustomerId, request.AgentName);

                if (success)
                {
                    await _hubContext.Clients.Group($"Call_{callId}").SendAsync("CallStarted", callId, request.AgentName);
                    _logger.LogInformation("Call {CallId} started by agent {AgentName}", callId, request.AgentName);
                }

                return Ok(success);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error starting call {CallId}", callId);
                return StatusCode(500, false);
            }
        }

        [HttpPost("{callId}/end")]
        public async Task<ActionResult<bool>> EndCall(string callId, [FromBody] EndCallRequest? request = null)
        {
            try
            {
                var success = await _callService.EndCallAsync(callId, request?.Notes);

                if (success)
                {
                    await _hubContext.NotifyCallEnded(callId);
                    _logger.LogInformation("Call {CallId} ended", callId);
                }

                return Ok(success);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error ending call {CallId}", callId);
                return StatusCode(500, false);
            }
        }

        [HttpGet("{callId}")]
        public async Task<ActionResult<CallLog>> GetCall(string callId)
        {
            try
            {
                var call = await _callService.GetCallByIdAsync(callId);
                if (call == null)
                {
                    return NotFound($"Call {callId} not found");
                }

                return Ok(call);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving call {CallId}", callId);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("active")]
        public async Task<ActionResult<List<CallLog>>> GetActiveCalls()
        {
            try
            {
                var activeCalls = await _callService.GetActiveCallsAsync();
                return Ok(activeCalls);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving active calls");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpPost("{callId}/notes")]
        public async Task<ActionResult<bool>> UpdateCallNotes(string callId, [FromBody] UpdateNotesRequest request)
        {
            try
            {
                var success = await _callService.UpdateCallNotesAsync(callId, request.Notes);
                return Ok(success);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating notes for call {CallId}", callId);
                return StatusCode(500, false);
            }
        }

        [HttpPost("{callId}/voice-modulation/start")]
        public async Task<ActionResult<bool>> StartVoiceModulation(string callId, [FromBody] StartVoiceModulationRequest request)
        {
            try
            {
                var success = await _voiceModulationService.StartRealTimeModulationAsync(
                    callId, 
                    request.SourceAccent, 
                    request.TargetAccent);

                if (success)
                {
                    await _hubContext.NotifyVoiceModulationStatus(callId, true);
                    _logger.LogInformation("Voice modulation started for call {CallId}: {SourceAccent} -> {TargetAccent}", 
                        callId, request.SourceAccent, request.TargetAccent);
                }

                return Ok(success);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error starting voice modulation for call {CallId}", callId);
                return StatusCode(500, false);
            }
        }

        [HttpPost("{callId}/voice-modulation/stop")]
        public async Task<ActionResult<bool>> StopVoiceModulation(string callId)
        {
            try
            {
                var success = await _voiceModulationService.StopRealTimeModulationAsync(callId);

                if (success)
                {
                    await _hubContext.NotifyVoiceModulationStatus(callId, false);
                    _logger.LogInformation("Voice modulation stopped for call {CallId}", callId);
                }

                return Ok(success);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error stopping voice modulation for call {CallId}", callId);
                return StatusCode(500, false);
            }
        }

        [HttpPost("voice-modulation/convert")]
        public async Task<ActionResult<VoiceModulationResponse>> ConvertVoice([FromBody] VoiceModulationRequest request)
        {
            try
            {
                var response = await _voiceModulationService.ConvertAccentAsync(request);
                return Ok(response);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error converting voice for call {CallId}", request.CallId);
                return StatusCode(500, new VoiceModulationResponse
                {
                    Success = false,
                    Message = "Internal server error during voice conversion"
                });
            }
        }

        // Simulate incoming calls for testing
        [HttpPost("simulate-incoming")]
        public async Task<ActionResult<CallResponseDto>> SimulateIncomingCall([FromBody] SimulateCallRequest request)
        {
            try
            {
                var incomingCall = new IncomingCallDto
                {
                    CallId = Guid.NewGuid().ToString(),
                    PhoneNumber = request.PhoneNumber,
                    CallTime = DateTime.UtcNow,
                    CallType = "Incoming",
                    CallerName = request.CallerName
                };

                return await ProcessIncomingCall(incomingCall);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error simulating incoming call");
                return StatusCode(500, new CallResponseDto
                {
                    Success = false,
                    Message = "Error simulating incoming call"
                });
            }
        }
    }

    // Request DTOs for the controller
    public class StartCallRequest
    {
        public int CustomerId { get; set; }
        public string AgentName { get; set; } = string.Empty;
    }

    public class EndCallRequest
    {
        public string? Notes { get; set; }
    }

    public class UpdateNotesRequest
    {
        public string Notes { get; set; } = string.Empty;
    }

    public class StartVoiceModulationRequest
    {
        public string SourceAccent { get; set; } = "Indian";
        public string TargetAccent { get; set; } = "American";
    }

    public class SimulateCallRequest
    {
        public string PhoneNumber { get; set; } = string.Empty;
        public string? CallerName { get; set; }
    }
}