using Microsoft.EntityFrameworkCore;
using CustomerSupportPortal.API.Data;
using CustomerSupportPortal.API.DTOs;
using CustomerSupportPortal.API.Models;

namespace CustomerSupportPortal.API.Services
{
    public class CallService : ICallService
    {
        private readonly CustomerSupportContext _context;
        private readonly ICustomerService _customerService;

        public CallService(CustomerSupportContext context, ICustomerService customerService)
        {
            _context = context;
            _customerService = customerService;
        }

        public async Task<CallResponseDto> ProcessIncomingCallAsync(IncomingCallDto incomingCall)
        {
            try
            {
                // Look up customer by phone number
                var customer = await _customerService.GetCustomerByPhoneNumberAsync(incomingCall.PhoneNumber);
                
                if (customer == null)
                {
                    // Create a new customer record if not found
                    var newCustomer = new Customer
                    {
                        Name = incomingCall.CallerName ?? "Unknown Caller",
                        PhoneNumber = incomingCall.PhoneNumber,
                        Email = $"unknown_{DateTime.UtcNow.Ticks}@placeholder.com",
                        CustomerStatus = "New",
                        AccountType = "Standard",
                        CreatedDate = DateTime.UtcNow
                    };

                    var createdCustomer = await _customerService.CreateCustomerAsync(newCustomer);
                    customer = await _customerService.GetCustomerByIdAsync(createdCustomer.Id);
                }

                // Create call log entry
                var callLog = new CallLog
                {
                    CustomerId = customer!.Id,
                    PhoneNumber = incomingCall.PhoneNumber,
                    CallStartTime = incomingCall.CallTime,
                    CallStatus = "Incoming",
                    CallType = incomingCall.CallType,
                    CallId = incomingCall.CallId
                };

                _context.CallLogs.Add(callLog);
                await _context.SaveChangesAsync();

                // Update customer's last contact date
                var customerEntity = await _context.Customers.FindAsync(customer.Id);
                if (customerEntity != null)
                {
                    customerEntity.LastContactDate = DateTime.UtcNow;
                    await _context.SaveChangesAsync();
                }

                return new CallResponseDto
                {
                    Success = true,
                    Message = "Incoming call processed successfully",
                    Customer = customer,
                    CallId = incomingCall.CallId
                };
            }
            catch (Exception ex)
            {
                return new CallResponseDto
                {
                    Success = false,
                    Message = $"Error processing incoming call: {ex.Message}",
                    Customer = null,
                    CallId = incomingCall.CallId
                };
            }
        }

        public async Task<bool> StartCallAsync(string callId, int customerId, string agentName)
        {
            try
            {
                var callLog = await _context.CallLogs
                    .FirstOrDefaultAsync(cl => cl.CallId == callId);

                if (callLog == null)
                    return false;

                callLog.CallStatus = "Active";
                callLog.AgentName = agentName;
                callLog.CallStartTime = DateTime.UtcNow;

                await _context.SaveChangesAsync();
                return true;
            }
            catch (Exception)
            {
                return false;
            }
        }

        public async Task<bool> EndCallAsync(string callId, string? notes = null)
        {
            try
            {
                var callLog = await _context.CallLogs
                    .FirstOrDefaultAsync(cl => cl.CallId == callId);

                if (callLog == null)
                    return false;

                callLog.CallStatus = "Completed";
                callLog.CallEndTime = DateTime.UtcNow;
                callLog.Notes = notes;

                if (callLog.CallEndTime.HasValue)
                {
                    callLog.Duration = (int)(callLog.CallEndTime.Value - callLog.CallStartTime).TotalSeconds;
                }

                await _context.SaveChangesAsync();
                return true;
            }
            catch (Exception)
            {
                return false;
            }
        }

        public async Task<CallLog?> GetCallByIdAsync(string callId)
        {
            try
            {
                return await _context.CallLogs
                    .Include(cl => cl.Customer)
                    .FirstOrDefaultAsync(cl => cl.CallId == callId);
            }
            catch (Exception)
            {
                return null;
            }
        }

        public async Task<List<CallLog>> GetCallHistoryAsync(int customerId)
        {
            try
            {
                return await _context.CallLogs
                    .Where(cl => cl.CustomerId == customerId)
                    .OrderByDescending(cl => cl.CallStartTime)
                    .Take(20)
                    .ToListAsync();
            }
            catch (Exception)
            {
                return new List<CallLog>();
            }
        }

        public async Task<bool> UpdateCallNotesAsync(string callId, string notes)
        {
            try
            {
                var callLog = await _context.CallLogs
                    .FirstOrDefaultAsync(cl => cl.CallId == callId);

                if (callLog == null)
                    return false;

                callLog.Notes = notes;
                await _context.SaveChangesAsync();
                return true;
            }
            catch (Exception)
            {
                return false;
            }
        }

        public async Task<List<CallLog>> GetActiveCallsAsync()
        {
            try
            {
                return await _context.CallLogs
                    .Include(cl => cl.Customer)
                    .Where(cl => cl.CallStatus == "Active" || cl.CallStatus == "Incoming")
                    .OrderByDescending(cl => cl.CallStartTime)
                    .ToListAsync();
            }
            catch (Exception)
            {
                return new List<CallLog>();
            }
        }
    }
}