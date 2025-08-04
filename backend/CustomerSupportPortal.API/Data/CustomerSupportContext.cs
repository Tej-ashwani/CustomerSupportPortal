using Microsoft.EntityFrameworkCore;
using CustomerSupportPortal.API.Models;

namespace CustomerSupportPortal.API.Data
{
    public class CustomerSupportContext : DbContext
    {
        public CustomerSupportContext(DbContextOptions<CustomerSupportContext> options) : base(options)
        {
        }

        public DbSet<Customer> Customers { get; set; }
        public DbSet<CallLog> CallLogs { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure Customer entity
            modelBuilder.Entity<Customer>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => e.PhoneNumber).IsUnique();
                entity.HasIndex(e => e.Email).IsUnique();
                entity.Property(e => e.CreatedDate).HasDefaultValueSql("GETUTCDATE()");
            });

            // Configure CallLog entity
            modelBuilder.Entity<CallLog>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasOne(e => e.Customer)
                      .WithMany(e => e.CallLogs)
                      .HasForeignKey(e => e.CustomerId)
                      .OnDelete(DeleteBehavior.Cascade);
                
                entity.Property(e => e.CallStartTime).HasDefaultValueSql("GETUTCDATE()");
            });

            // Seed sample data
            modelBuilder.Entity<Customer>().HasData(
                new Customer
                {
                    Id = 1,
                    Name = "John Smith",
                    PhoneNumber = "+1234567890",
                    Email = "john.smith@email.com",
                    Address = "123 Main St, New York, NY 10001",
                    AccountType = "Premium",
                    CustomerStatus = "Active",
                    CreatedDate = DateTime.UtcNow.AddDays(-30),
                    Notes = "VIP customer, prefers phone support"
                },
                new Customer
                {
                    Id = 2,
                    Name = "Sarah Johnson",
                    PhoneNumber = "+1987654321",
                    Email = "sarah.johnson@email.com",
                    Address = "456 Oak Ave, Los Angeles, CA 90210",
                    AccountType = "Standard",
                    CustomerStatus = "Active",
                    CreatedDate = DateTime.UtcNow.AddDays(-15),
                    Notes = "Technical support specialist needed"
                },
                new Customer
                {
                    Id = 3,
                    Name = "Raj Patel",
                    PhoneNumber = "+1555123456",
                    Email = "raj.patel@email.com",
                    Address = "789 Pine St, Chicago, IL 60601",
                    AccountType = "Premium",
                    CustomerStatus = "Active",
                    CreatedDate = DateTime.UtcNow.AddDays(-45),
                    Notes = "Prefers American accent for support calls"
                }
            );
        }
    }
}