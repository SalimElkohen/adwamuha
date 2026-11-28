// The two reminders every new journey starts with (they can be changed or removed):
// the morning one lists the day's goals, the evening one only comes if the day isn't ticked yet.
export function defaultReminders() {
  return [
    { id: 'r_m', time: '07:00', on: true, label: '', goalIds: [] },
    { id: 'r_e', time: '21:30', on: true, label: '', goalIds: [], skipIfDone: true },
  ];
}
