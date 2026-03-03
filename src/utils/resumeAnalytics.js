export const normalizeApplications = (applications) => {
  const safeApps = Array.isArray(applications) ? applications : [];
  return safeApps.map((item) => ({
    id: item?.id || '',
    userId: item?.userId || '',
    userName: item?.userName || 'Unknown',
    jobTitle: item?.jobTitle || 'Unknown',
    company: item?.company || 'Unknown',
    resumeType: item?.resumeType || 'Unknown',
    atsScore: Number(item?.atsScore) || 0,
    appliedAt: item?.appliedAt || '',
    status: item?.status || 'unknown',
  }));
};

export const getResumeStats = (applications) => {
  const safeApps = normalizeApplications(applications);
  const totalApplications = safeApps.length;
  const uniqueUsers = new Set(safeApps.map((item) => item?.userId || '')).size;
  const totalAts = safeApps.reduce((sum, item) => sum + (Number(item?.atsScore) || 0), 0);
  const averageAtsScore = totalApplications ? Number((totalAts / totalApplications).toFixed(1)) : 0;
  const shortlistedCount = safeApps.filter((item) => (item?.status || '').toLowerCase?.() === 'shortlisted').length;

  return {
    totalApplications,
    uniqueUsers,
    averageAtsScore,
    shortlistedCount,
  };
};

export const getResumeTypeBreakdown = (applications) => {
  const safeApps = normalizeApplications(applications);
  const totals = safeApps.reduce((acc, item) => {
    const key = item?.resumeType || 'Unknown';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const entries = Object.entries(totals);
  return entries.map(([label, count]) => ({
    label,
    count,
  }));
};

export const getJobTitleCounts = (applications) => {
  const safeApps = normalizeApplications(applications);
  const totals = safeApps.reduce((acc, item) => {
    const key = item?.jobTitle || 'Unknown';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const entries = Object.entries(totals);
  return entries.map(([label, count]) => ({
    label,
    count,
  }));
};
