import { teamMembers } from "../data/team.js";

export default function OurTeam() {
  return (
    <section className="team-page">
      <div className="container">
        <div className="team-page__header">
          <span className="eyebrow">Our Team</span>
          <h1>Meet the Makers</h1>
        </div>

        <div className="team-page__grid">
          {teamMembers.map((member) => (
            <article key={member.id} className="team-card">
              <img
                src="/images/placeholder.png"
                alt={`${member.designation} – ${member.name}`}
                loading="lazy"
                style={{ width: "100%", borderRadius: "8px", marginBottom: "1rem" }}
              />
              <h3>{member.name}</h3>
              <p>{member.designation}</p>
              <p>{member.bio}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
