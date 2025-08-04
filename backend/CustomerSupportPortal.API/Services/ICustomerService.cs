using CustomerSupportPortal.API.DTOs;
using CustomerSupportPortal.API.Models;

namespace CustomerSupportPortal.API.Services
{
    public interface ICustomerService
    {
        Task<CustomerInfoDto?> GetCustomerByPhoneNumberAsync(string phoneNumber);
        Task<CustomerInfoDto?> GetCustomerByIdAsync(int id);
        Task<List<Customer>> GetAllCustomersAsync();
        Task<Customer> CreateCustomerAsync(Customer customer);
        Task<Customer?> UpdateCustomerAsync(int id, Customer customer);
        Task<bool> DeleteCustomerAsync(int id);
        Task<List<CustomerInfoDto>> SearchCustomersAsync(string searchTerm);
    }
}