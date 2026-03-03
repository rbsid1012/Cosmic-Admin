import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { SectionHeader, Badge } from '../components/Badge';
import { theme } from '../theme/colors';
import { mockResumeApplications } from '../data/mockResumeApplications';
import {
  getResumeStats,
  getResumeTypeBreakdown,
  getJobTitleCounts,
  normalizeApplications,
} from '../utils/resumeAnalytics';
import { useAuth } from '../context/AuthContext';

const PIE_COLORS = [
  theme.colors.primary,
  theme.colors.mutedBronze,
  theme.colors.textSecondary,
  theme.colors.border,
];

const describeArc = (cx, cy, r, startAngle, endAngle) => {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} L ${cx} ${cy} Z`;
};

const polarToCartesian = (centerX, centerY, radius, angleInDegrees) => {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
};

const PieChart = ({ data, size = 160 }) => {
  const safeData = Array.isArray(data) ? data : [];
  const total = safeData.reduce((sum, item) => sum + (item?.count || 0), 0);
  const radius = size / 2;
  const center = size / 2;

  if (!total) {
    return (
      <View style={[styles.pieEmpty, { width: size, height: size, borderRadius: radius }]} />
    );
  }

  let cumulative = 0;
  return (
    <Svg width={size} height={size}>
      <G>
        {safeData.map((slice, index) => {
          const value = slice?.count || 0;
          const startAngle = (cumulative / total) * 360;
          const endAngle = ((cumulative + value) / total) * 360;
          cumulative += value;
          return (
            <Path
              key={`${slice?.label || 'slice'}_${index}`}
              d={describeArc(center, center, radius, startAngle, endAngle)}
              fill={slice?.color || PIE_COLORS[index % PIE_COLORS.length]}
            />
          );
        })}
      </G>
    </Svg>
  );
};

const BarChart = ({ data }) => {
  const safeData = Array.isArray(data) ? data : [];
  const maxValue = safeData.reduce((max, item) => Math.max(max, item?.count || 0), 0) || 1;

  return (
    <View style={styles.barChart}>
      {safeData.map((item, index) => {
        const widthPercent = ((item?.count || 0) / maxValue) * 100;
        return (
          <View key={`${item?.label || 'bar'}_${index}`} style={styles.barRow}>
            <Text style={styles.barLabel}>{item?.label || 'Unknown'}</Text>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${widthPercent}%` }]} />
            </View>
            <Text style={styles.barValue}>{item?.count || 0}</Text>
          </View>
        );
      })}
    </View>
  );
};

const StatusPill = ({ status }) => {
  const safeStatus = (status || '').toLowerCase?.();
  const statusMap = {
    shortlisted: { label: 'Shortlisted', color: theme.colors.mutedBronze },
    in_review: { label: 'In Review', color: theme.colors.textSecondary },
    rejected: { label: 'Rejected', color: theme.colors.primary },
  };
  const config = statusMap[safeStatus] || { label: status || 'Unknown', color: theme.colors.border };

  return <Badge text={config.label} color={config.color} />;
};

export default function ESummitDashboard() {
  const { state } = useAuth();
  const role = state.user?.role?.toLowerCase?.() || '';
  const canView = role === 'e_summit_admin' || role === 'super_admin';

  const applications = normalizeApplications(mockResumeApplications);
  const stats = getResumeStats(applications);
  const resumeTypes = getResumeTypeBreakdown(applications).map((item, index) => ({
    ...item,
    color: PIE_COLORS[index % PIE_COLORS.length],
  }));
  const jobTitles = getJobTitleCounts(applications);

  if (!canView) {
    return (
      <ScreenWrapper>
        <Card>
          <Text style={styles.deniedTitle}>Access Restricted</Text>
          <Text style={styles.deniedText}>You do not have permission to view E-Summit analytics.</Text>
        </Card>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <SectionHeader title="E-Summit Analytics" subtitle="Resume insights and application performance" />

      <View style={styles.statsGrid}>
        <Card style={styles.statCard}>
          <Text style={styles.statLabel}>Total Applications</Text>
          <Text style={styles.statValue}>{stats?.totalApplications || 0}</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statLabel}>Unique Users</Text>
          <Text style={styles.statValue}>{stats?.uniqueUsers || 0}</Text>
        </Card>
      </View>
      <View style={styles.statsGrid}>
        <Card style={styles.statCard}>
          <Text style={styles.statLabel}>Average ATS Score</Text>
          <Text style={styles.statValue}>{stats?.averageAtsScore || 0}</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statLabel}>Shortlisted Count</Text>
          <Text style={styles.statValue}>{stats?.shortlistedCount || 0}</Text>
        </Card>
      </View>

      <SectionHeader title="Resume Type Breakdown" subtitle="Pie chart overview" />
      <Card style={styles.chartCard}>
        <View style={styles.pieSection}>
          <PieChart data={resumeTypes} />
          <View style={styles.legend}>
            {resumeTypes.map((item, index) => (
              <View key={`${item?.label || 'legend'}_${index}`} style={styles.legendRow}>
                <View style={[styles.legendDot, { backgroundColor: item?.color }]} />
                <Text style={styles.legendLabel}>{item?.label || 'Unknown'}</Text>
                <Text style={styles.legendValue}>{item?.count || 0}</Text>
              </View>
            ))}
          </View>
        </View>
      </Card>

      <SectionHeader title="Applications by Job Title" subtitle="Bar chart overview" />
      <Card style={styles.chartCard}>
        <BarChart data={jobTitles} />
      </Card>

      <SectionHeader title="Resume Applications" subtitle="Latest submissions" />
      <Card style={styles.tableCard}>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableCell, styles.tableHeaderText]}>User</Text>
          <Text style={[styles.tableCell, styles.tableHeaderText]}>Job Title</Text>
          <Text style={[styles.tableCell, styles.tableHeaderText]}>Type</Text>
          <Text style={[styles.tableCell, styles.tableHeaderText]}>ATS</Text>
          <Text style={[styles.tableCell, styles.tableHeaderText]}>Status</Text>
        </View>
        <FlatList
          data={applications}
          keyExtractor={(item) => item?.id || Math.random().toString()}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <View style={styles.tableRow}>
              <Text style={styles.tableCell}>{item?.userName || 'Unknown'}</Text>
              <Text style={styles.tableCell}>{item?.jobTitle || 'Unknown'}</Text>
              <Text style={styles.tableCell}>{item?.resumeType || 'Unknown'}</Text>
              <Text style={styles.tableCell}>{Number(item?.atsScore) || 0}</Text>
              <View style={styles.tableCell}>
                <StatusPill status={item?.status} />
              </View>
            </View>
          )}
        />
      </Card>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  statCard: {
    flex: 1,
  },
  statLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
  },
  statValue: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.xxl,
    fontWeight: '700',
    marginTop: theme.spacing.sm,
  },
  chartCard: {
    paddingVertical: theme.spacing.lg,
  },
  pieSection: {
    flexDirection: 'row',
    gap: theme.spacing.lg,
    alignItems: 'center',
  },
  pieEmpty: {
    borderWidth: 2,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceSecondary,
  },
  legend: {
    flex: 1,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: theme.spacing.sm,
  },
  legendLabel: {
    color: theme.colors.textPrimary,
    flex: 1,
    fontSize: theme.fonts.sizes.sm,
  },
  legendValue: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
  },
  barChart: {
    gap: theme.spacing.md,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  barLabel: {
    color: theme.colors.textSecondary,
    width: 110,
    fontSize: theme.fonts.sizes.sm,
  },
  barTrack: {
    flex: 1,
    height: 10,
    backgroundColor: theme.colors.surfacePrimary,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  barFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 6,
  },
  barValue: {
    color: theme.colors.textPrimary,
    width: 30,
    textAlign: 'right',
    fontSize: theme.fonts.sizes.sm,
  },
  tableCard: {
    paddingHorizontal: theme.spacing.md,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  tableHeaderText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
    fontWeight: '700',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  tableCell: {
    flex: 1,
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.xs,
  },
  deniedTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.lg,
    fontWeight: '700',
    marginBottom: theme.spacing.sm,
  },
  deniedText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.md,
  },
});
