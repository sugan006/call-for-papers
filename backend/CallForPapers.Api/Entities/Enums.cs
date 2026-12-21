namespace CallForPapers.Api.Entities;

public enum EventFamily
{
    Research,
    Tech
}

public enum EventMode
{
    InPerson,
    Online,
    Hybrid
}

public enum EventStatus
{
    Draft,
    Published,
    Archived
}

public enum OrganiserKind
{
    University,
    Institute,
    ProfessionalBody,
    Community,
    Company
}

public enum SubmissionStatus
{
    Pending,
    Approved,
    Rejected
}
