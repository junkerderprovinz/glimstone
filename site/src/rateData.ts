// The rate field demos: a limit in whole kB/s as the field keeps it, and the
// rclone form an app would hand on.
export const RATE_START = 750;

export const RATE_TIMETABLE = "08:00,8M 23:00,off";

export const rcloneRate = (kb: number) => (kb === 0 ? "off" : kb % 1024 === 0 ? `${kb / 1024}M` : `${kb}k`);
