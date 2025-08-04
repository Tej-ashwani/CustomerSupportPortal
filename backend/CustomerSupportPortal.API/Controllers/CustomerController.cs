using Microsoft.AspNetCore.Mvc;
using CustomerSupportPortal.API.DTOs;
using CustomerSupportPortal.API.Services;
using CustomerSupportPortal.API.Models;

namespace CustomerSupportPortal.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CustomerController : ControllerBase
    {
        private readonly ICustomerService _customerService;
        private readonly ICallService _callService;
        private readonly ILogger<CustomerController> _logger;

        public CustomerController(
            ICustomerService customerService,
            ICallService callService,
            ILogger<CustomerController> logger)
        {
            _customerService = customerService;
            _callService = callService;
            _logger = logger;
        }

        [HttpGet("phone/{phoneNumber}")]
        public async Task<ActionResult<CustomerInfoDto>> GetCustomerByPhoneNumber(string phoneNumber)
        {
            try
            {
                _logger.LogInformation("Looking up customer by phone number: {PhoneNumber}", phoneNumber);

                var customer = await _customerService.GetCustomerByPhoneNumberAsync(phoneNumber);
                if (customer == null)
                {
                    return NotFound($"Customer with phone number {phoneNumber} not found");
                }

                return Ok(customer);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving customer by phone number {PhoneNumber}", phoneNumber);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<CustomerInfoDto>> GetCustomerById(int id)
        {
            try
            {
                var customer = await _customerService.GetCustomerByIdAsync(id);
                if (customer == null)
                {
                    return NotFound($"Customer with ID {id} not found");
                }

                return Ok(customer);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving customer by ID {CustomerId}", id);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet]
        public async Task<ActionResult<List<Customer>>> GetAllCustomers()
        {
            try
            {
                var customers = await _customerService.GetAllCustomersAsync();
                return Ok(customers);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving all customers");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("search")]
        public async Task<ActionResult<List<CustomerInfoDto>>> SearchCustomers([FromQuery] string searchTerm)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(searchTerm))
                {
                    return BadRequest("Search term is required");
                }

                var customers = await _customerService.SearchCustomersAsync(searchTerm);
                return Ok(customers);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error searching customers with term: {SearchTerm}", searchTerm);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpPost]
        public async Task<ActionResult<Customer>> CreateCustomer([FromBody] CreateCustomerRequest request)
        {
            try
            {
                var customer = new Customer
                {
                    Name = request.Name,
                    PhoneNumber = request.PhoneNumber,
                    Email = request.Email,
                    Address = request.Address,
                    AccountType = request.AccountType ?? "Standard",
                    CustomerStatus = request.CustomerStatus ?? "Active",
                    Notes = request.Notes
                };

                var createdCustomer = await _customerService.CreateCustomerAsync(customer);
                return CreatedAtAction(nameof(GetCustomerById), new { id = createdCustomer.Id }, createdCustomer);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating customer");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<Customer>> UpdateCustomer(int id, [FromBody] UpdateCustomerRequest request)
        {
            try
            {
                var customer = new Customer
                {
                    Name = request.Name,
                    PhoneNumber = request.PhoneNumber,
                    Email = request.Email,
                    Address = request.Address,
                    AccountType = request.AccountType,
                    CustomerStatus = request.CustomerStatus,
                    Notes = request.Notes
                };

                var updatedCustomer = await _customerService.UpdateCustomerAsync(id, customer);
                if (updatedCustomer == null)
                {
                    return NotFound($"Customer with ID {id} not found");
                }

                return Ok(updatedCustomer);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating customer {CustomerId}", id);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult<bool>> DeleteCustomer(int id)
        {
            try
            {
                var success = await _customerService.DeleteCustomerAsync(id);
                if (!success)
                {
                    return NotFound($"Customer with ID {id} not found");
                }

                return Ok(true);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting customer {CustomerId}", id);
                return StatusCode(500, false);
            }
        }

        [HttpGet("{id}/call-history")]
        public async Task<ActionResult<List<CallLog>>> GetCustomerCallHistory(int id)
        {
            try
            {
                var callHistory = await _callService.GetCallHistoryAsync(id);
                return Ok(callHistory);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving call history for customer {CustomerId}", id);
                return StatusCode(500, "Internal server error");
            }
        }
    }

    // Request DTOs for the controller
    public class CreateCustomerRequest
    {
        public string Name { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Address { get; set; }
        public string? AccountType { get; set; }
        public string? CustomerStatus { get; set; }
        public string? Notes { get; set; }
    }

    public class UpdateCustomerRequest
    {
        public string Name { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Address { get; set; }
        public string? AccountType { get; set; }
        public string? CustomerStatus { get; set; }
        public string? Notes { get; set; }
    }
}