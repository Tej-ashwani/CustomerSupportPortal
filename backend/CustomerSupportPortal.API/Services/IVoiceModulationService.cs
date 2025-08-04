using CustomerSupportPortal.API.DTOs;

namespace CustomerSupportPortal.API.Services
{
    public interface IVoiceModulationService
    {
        Task<VoiceModulationResponse> ConvertAccentAsync(VoiceModulationRequest request);
        Task<bool> IsVoiceModulationAvailableAsync();
        Task<byte[]> ProcessRealTimeAudioAsync(byte[] audioData, string sourceAccent, string targetAccent);
        Task<bool> StartRealTimeModulationAsync(string callId, string sourceAccent, string targetAccent);
        Task<bool> StopRealTimeModulationAsync(string callId);
    }
}