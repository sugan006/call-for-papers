using CallForPapers.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace CallForPapers.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Event> Events => Set<Event>();
    public DbSet<EventType> EventTypes => Set<EventType>();
    public DbSet<Field> Fields => Set<Field>();
    public DbSet<EventField> EventFields => Set<EventField>();
    public DbSet<Organiser> Organisers => Set<Organiser>();
    public DbSet<Submission> Submissions => Set<Submission>();
    public DbSet<Guide> Guides => Set<Guide>();
    public DbSet<AdminUser> AdminUsers => Set<AdminUser>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Event>(e =>
        {
            e.Ignore(x => x.LastDay);
            e.Property(x => x.Slug).HasMaxLength(200);
            e.Property(x => x.Title).HasMaxLength(300);
            e.Property(x => x.Summary).HasMaxLength(4000);
            e.Property(x => x.City).HasMaxLength(100);
            e.Property(x => x.Venue).HasMaxLength(300);
            e.Property(x => x.Fee).HasMaxLength(200);
            e.Property(x => x.Publisher).HasMaxLength(200);
            e.Property(x => x.OfficialUrl).HasMaxLength(500);
            e.Property(x => x.Mode).HasConversion<string>().HasMaxLength(20);
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);

            e.HasIndex(x => x.Slug).IsUnique();
            e.HasIndex(x => x.Status);
            e.HasIndex(x => x.StartDate);
            e.HasIndex(x => x.SubmissionDeadline);

            e.HasOne(x => x.EventType).WithMany().HasForeignKey(x => x.EventTypeId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Organiser).WithMany(o => o.Events).HasForeignKey(x => x.OrganiserId).OnDelete(DeleteBehavior.Restrict);
        });

        b.Entity<EventType>(e =>
        {
            e.Property(x => x.Slug).HasMaxLength(100);
            e.Property(x => x.Name).HasMaxLength(100);
            e.Property(x => x.Family).HasConversion<string>().HasMaxLength(20);
            e.HasIndex(x => x.Slug).IsUnique();
        });

        b.Entity<Field>(e =>
        {
            e.Property(x => x.Slug).HasMaxLength(100);
            e.Property(x => x.Name).HasMaxLength(100);
            e.HasIndex(x => x.Slug).IsUnique();
        });

        b.Entity<EventField>(e =>
        {
            e.HasKey(x => new { x.EventId, x.FieldId });
            e.HasOne(x => x.Event).WithMany(ev => ev.EventFields).HasForeignKey(x => x.EventId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Field).WithMany().HasForeignKey(x => x.FieldId).OnDelete(DeleteBehavior.Restrict);
        });

        b.Entity<Organiser>(e =>
        {
            e.Property(x => x.Slug).HasMaxLength(200);
            e.Property(x => x.Name).HasMaxLength(300);
            e.Property(x => x.Kind).HasConversion<string>().HasMaxLength(30);
            e.Property(x => x.City).HasMaxLength(100);
            e.Property(x => x.WebsiteUrl).HasMaxLength(500);
            e.Property(x => x.LogoUrl).HasMaxLength(500);
            e.HasIndex(x => x.Slug).IsUnique();
        });

        b.Entity<Submission>(e =>
        {
            e.Property(x => x.PayloadJson).HasColumnType("jsonb");
            e.Property(x => x.SubmitterName).HasMaxLength(200);
            e.Property(x => x.SubmitterEmail).HasMaxLength(254);
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
            e.Property(x => x.ReviewNote).HasMaxLength(1000);
            e.HasIndex(x => x.Status);
        });

        b.Entity<Guide>(e =>
        {
            e.Property(x => x.Slug).HasMaxLength(200);
            e.Property(x => x.Title).HasMaxLength(300);
            e.Property(x => x.Summary).HasMaxLength(500);
            e.Property(x => x.CoverImageUrl).HasMaxLength(500);
            e.HasIndex(x => x.Slug).IsUnique();
        });

        b.Entity<AdminUser>(e =>
        {
            e.Property(x => x.Email).HasMaxLength(254);
            e.Property(x => x.Role).HasMaxLength(30);
            e.HasIndex(x => x.Email).IsUnique();
        });
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var now = DateTimeOffset.UtcNow;

        foreach (var entry in ChangeTracker.Entries())
        {
            if (entry.State is not (EntityState.Added or EntityState.Modified)) continue;

            switch (entry.Entity)
            {
                case Event ev:
                    if (entry.State == EntityState.Added) ev.CreatedAt = now;
                    ev.UpdatedAt = now;
                    break;
                case Guide g:
                    if (entry.State == EntityState.Added) g.CreatedAt = now;
                    g.UpdatedAt = now;
                    break;
                case Submission s when entry.State == EntityState.Added:
                    s.CreatedAt = now;
                    break;
                case AdminUser a when entry.State == EntityState.Added:
                    a.CreatedAt = now;
                    break;
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}
