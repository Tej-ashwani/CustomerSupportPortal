namespace CustomerSupportPortal.API.DTOs
{
    public class IncomingCallDto
    {
        public string CallId { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public DateTime CallTime { get; set; }
        public string CallType { get; set; } = "Incoming";
        public string? CallerName { get; set; }
    }

    public class CustomerInfoDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Address { get; set; }
        public string? AccountType { get; set; }
        public string? CustomerStatus { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime? LastContactDate { get; set; }
        public string? Notes { get; set; }
        public List<CallLogDto> RecentCalls { get; set; } = new List<CallLogDto>();
    }

    public class CallLogDto
    {
        public int Id { get; set; }
        public DateTime CallStartTime { get; set; }
        public DateTime? CallEndTime { get; set; }
        public string CallStatus { get; set; } = string.Empty;
        public string? CallType { get; set; }
        public int? Duration { get; set; }
        public string? Notes { get; set; }
        public string? AgentName { get; set; }
        public bool AccentConversionUsed { get; set; }
    }

    public class CallResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public CustomerInfoDto? Customer { get; set; }
        public string? CallId { get; set; }
    }

    public class VoiceModulationRequest
    {
        public string CallId { get; set; } = string.Empty;
        public byte[] AudioData { get; set; } = Array.Empty<byte>();
        public string SourceAccent { get; set; } = "Indian";
        public string TargetAccent { get; set; } = "American";
        public int SampleRate { get; set; } = 44100;
    }

    public class VoiceModulationResponse
    {
        public bool Success { get; set; }
        public byte[] ModulatedAudio { get; set; } = Array.Empty<byte>();
        public string Message { get; set; } = string.Empty;
    }
}