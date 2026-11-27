# Student work board

Student work lists now open as a delivery board inspired by issue trackers. Assignments, tasks and projects share Backlog, To do, In progress, Doubts / Blocked, In review and Completed columns. The existing type, status, title and batch filters apply before the board; projects show their own board. A list view is also available.

Cards show activity type, required-work indicator, title, batch, course, estimated effort, deadline, overdue state and trainer identity. Open a card for the existing instructions, questions, saved evidence, submission receipts and feedback. Drag between planning columns or use each card's status selector; no mouse dragging is required.

Planning positions and private doubt notes are saved per student and assignment in the additive `student_work_board_positions` table. Updates enforce current membership, enrollment, batch state, assignment ownership and optimistic revisions. Planning changes do not alter completion metrics, submission attempts, grading, team members' boards or trainer review states. Private doubts do not send a trainer message; use the activity's Questions tab for that.

Submitted work automatically appears in In review. Verified completed work appears in Completed. These columns cannot be manually assigned. Published revision requests return to work-in-progress unless the student explicitly chooses another planning status. Existing submissions, trainer review and evidence workflows remain intact. Trainer views are unchanged.

Validation: 160 UI checks, 22 existing work workflow tests, and three dedicated board API tests against each backend copy. The local configured database was backed up before starting the API with the additive table. No production deployment was performed.
