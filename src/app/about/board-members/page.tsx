import TeamDirectory from "@/components/TeamDirectory";
import "./board.css";

export default function BoardMembersPage() {
  return (
    <main className="board-page">
      <div className="board-intro">
        <div>
          <p className="about-kicker">About HEMT &nbsp; / &nbsp; Board Members</p>
          <h1>Guidance grounded in <em>service.</em></h1>
        </div>
        <p>Meet the board members providing governance and strategic direction for HEMT.</p>
      </div>
      <TeamDirectory group="BOARD" />
    </main>
  );
}
