using Microsoft.EntityFrameworkCore;
using CustomerSupportPortal.API.Data;
using CustomerSupportPortal.API.DTOs;
using CustomerSupportPortal.API.Models;

namespace CustomerSupportPortal.API.Services
{
    public class CustomerService : ICustomerService
    {
        private readonly CustomerSupportContext _context;

        public CustomerService(CustomerSupportContext context)
        {
            _context = context;
        }

        public async Task<CustomerInfoDto?> GetCustomerByPhoneNumberAsync(string phoneNumber)
        {
            try
            {
                var customer = await _context.Customers
                    .Include(c => c.CallLogs.OrderByDescending(cl => cl.CallStartTime).Take(5))
                    .FirstOrDefaultAsync(c => c.PhoneNumber == phoneNumber);

                if (customer == null)
                    return null;

                return MapToCustomerInfoDto(customer);
            }
            catch (Exception ex)
            {
                throw new Exception($"Error retrieving customer by phone number: {ex.Message}", ex);
            }
        }

        public async Task<CustomerInfoDto?> GetCustomerByIdAsync(int id)
        {
            try
            {
                var customer = await _context.Customers
                    .Include(c => c.CallLogs.OrderByDescending(cl => cl.CallStartTime).Take(5))
                    .FirstOrDefaultAsync(c => c.Id == id);

                if (customer == null)
                    return null;

                return MapToCustomerInfoDto(customer);
            }
            catch (Exception ex)
            {
                throw new Exception($"Error retrieving customer by ID: {ex.Message}", ex);
            }
        }

        public async Task<List<Customer>> GetAllCustomersAsync()
        {
            try
            {
                return await _context.Customers
                    .OrderBy(c => c.Name)
                    .ToListAsync();
            }
            catch (Exception ex)
            {
                throw new Exception($"Error retrieving all customers: {ex.Message}", ex);
            }
        }

        public async Task<Customer> CreateCustomerAsync(Customer customer)
        {
            try
            {
                customer.CreatedDate = DateTime.UtcNow;
                _context.Customers.Add(customer);
                await _context.SaveChangesAsync();
                return customer;
            }
            catch (Exception ex)
            {
                throw new Exception($"Error creating customer: {ex.Message}", ex);
            }
        }

        public async Task<Customer?> UpdateCustomerAsync(int id, Customer customer)
        {
            try
            {
                var existingCustomer = await _context.Customers.FindAsync(id);
                if (existingCustomer == null)
                    return null;

                existingCustomer.Name = customer.Name;
                existingCustomer.PhoneNumber = customer.PhoneNumber;
                existingCustomer.Email = customer.Email;
                existingCustomer.Address = customer.Address;
                existingCustomer.AccountType = customer.AccountType;
                existingCustomer.CustomerStatus = customer.CustomerStatus;
                existingCustomer.Notes = customer.Notes;

                await _context.SaveChangesAsync();
                return existingCustomer;
            }
            catch (Exception ex)
            {
                throw new Exception($"Error updating customer: {ex.Message}", ex);
            }
        }

        public async Task<bool> DeleteCustomerAsync(int id)
        {
            try
            {
                var customer = await _context.Customers.FindAsync(id);
                if (customer == null)
                    return false;

                _context.Customers.Remove(customer);
                await _context.SaveChangesAsync();
                return true;
            }
            catch (Exception ex)
            {
                throw new Exception($"Error deleting customer: {ex.Message}", ex);
            }
        }

        public async Task<List<CustomerInfoDto>> SearchCustomersAsync(string searchTerm)
        {
            try
            {
                var customers = await _context.Customers
                    .Include(c => c.CallLogs.OrderByDescending(cl => cl.CallStartTime).Take(3))
                    .Where(c => c.Name.Contains(searchTerm) || 
                               c.PhoneNumber.Contains(searchTerm) || 
                               c.Email.Contains(searchTerm))
                    .OrderBy(c => c.Name)
                    .ToListAsync();

                return customers.Select(MapToCustomerInfoDto).ToList();
            }
            catch (Exception ex)
            {
                throw new Exception($"Error searching customers: {ex.Message}", ex);
            }
        }

        private static CustomerInfoDto MapToCustomerInfoDto(Customer customer)
        {
            return new CustomerInfoDto
            {
                Id = customer.Id,
                Name = customer.Name,
                PhoneNumber = customer.PhoneNumber,
                Email = customer.Email,
                Address = customer.Address,
                AccountType = customer.AccountType,
                CustomerStatus = customer.CustomerStatus,
                CreatedDate = customer.CreatedDate,
                LastContactDate = customer.LastContactDate,
                Notes = customer.Notes,
                RecentCalls = customer.CallLogs.Select(cl => new CallLogDto
                {
                    Id = cl.Id,
                    CallStartTime = cl.CallStartTime,
                    CallEndTime = cl.CallEndTime,
                    CallStatus = cl.CallStatus,
                    CallType = cl.CallType,
                    Duration = cl.Duration,
                    Notes = cl.Notes,
                    AgentName = cl.AgentName,
                    AccentConversionUsed = cl.AccentConversionUsed
                }).ToList()
            };
        }
    }
}