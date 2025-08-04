using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CustomerSupportPortal.API.Models
{
    public class CallLog
    {
        [Key]
        public int Id { get; set; }
        
        [Required]
        public int CustomerId { get; set; }
        
        [Required]
        [StringLength(20)]
        public string PhoneNumber { get; set; } = string.Empty;
        
        [Required]
        public DateTime CallStartTime { get; set; }
        
        public DateTime? CallEndTime { get; set; }
        
        [Required]
        [StringLength(20)]
        public string CallStatus { get; set; } = string.Empty; // Incoming, Active, Completed, Missed
        
        [StringLength(50)]
        public string? CallType { get; set; } // Support, Sales, Complaint, etc.
        
        public int? Duration { get; set; } // Duration in seconds
        
        [StringLength(500)]
        public string? Notes { get; set; }
        
        [StringLength(100)]
        public string? AgentName { get; set; }
        
        public bool AccentConversionUsed { get; set; } = false;
        
        [StringLength(50)]
        public string? CallId { get; set; } // External call system ID
        
        // Navigation property
        [ForeignKey("CustomerId")]
        public virtual Customer Customer { get; set; } = null!;
    }
}