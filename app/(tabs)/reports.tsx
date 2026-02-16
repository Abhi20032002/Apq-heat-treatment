import { MaterialIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useEffect, useState } from 'react';
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import Colors from '../../constants/Colors';
import { getAllEmployees, getDailyReport, getMonthlyReport } from '../../database/repository';
import { getStockSummary } from '../../database/stockRepository';

const { width } = Dimensions.get('window');

export default function ReportsScreen() {
    const [reportType, setReportType] = useState('Daily'); // 'Daily' | 'Monthly' | 'Stock'
    const [date, setDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [dailyStats, setDailyStats] = useState({
        totalEmployees: 0,
        presentCount: 0,
        absentCount: 0,
        dayShift: 0,
        nightShift: 0
    });
    const [monthlyData, setMonthlyData] = useState<any[]>([]);
    const [stockStats, setStockStats] = useState<any>(null);

    useEffect(() => {
        loadReports();
    }, [date, reportType]);

    const loadReports = async () => {
        try {
            if (reportType === 'Stock') {
                const stats = await getStockSummary();
                setStockStats(stats);
                return;
            }

            const emps = await getAllEmployees();
            const totalCount = emps.length;

            if (reportType === 'Daily') {
                const formattedDate = date.toISOString().split('T')[0];
                const stats = await getDailyReport(formattedDate);

                let present = 0;
                let absent = 0;
                let day = 0;
                let night = 0;

                stats.forEach((s: any) => {
                    if (s.status === 'Present') present += s.count;
                    if (s.status === 'Absent') absent += s.count;
                    if (s.shift === 'Day') day += s.count;
                    if (s.shift === 'Night') night += s.count;
                });

                setDailyStats({
                    totalEmployees: totalCount,
                    presentCount: present,
                    absentCount: absent,
                    dayShift: day,
                    nightShift: night
                });
            } else if (reportType === 'Monthly') {
                const monthYear = date.toISOString().slice(0, 7); // 'YYYY-MM'
                const data = await getMonthlyReport(monthYear);
                setMonthlyData(data);
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(false);
        if (selectedDate) {
            setDate(selectedDate);
        }
    };

    const renderDailyReport = () => (
        <View style={styles.content}>
            <View style={styles.statsGrid}>
                <View style={[styles.statCard, { width: width - 32 }]}>
                    <Text style={styles.statLabel}>Total Employees</Text>
                    <Text style={styles.statValue}>{dailyStats.totalEmployees}</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Present</Text>
                    <Text style={[styles.statValue, { color: Colors.dark.success }]}>{dailyStats.presentCount}</Text>
                </View>
                <View style={[styles.statCard]}>
                    <Text style={styles.statLabel}>Absent</Text>
                    <Text style={[styles.statValue, { color: Colors.dark.error }]}>{dailyStats.absentCount}</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Day Shift</Text>
                    <Text style={styles.statValue}>{dailyStats.dayShift}</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Night Shift</Text>
                    <Text style={styles.statValue}>{dailyStats.nightShift}</Text>
                </View>
            </View>

            <View style={styles.infoBox}>
                <MaterialIcons name="info-outline" size={20} color="#666" />
                <Text style={styles.infoText}>
                    Daily counts are based on unique shift markings for the selected date.
                </Text>
            </View>
        </View>
    );

    const renderMonthlyReport = () => (
        <View style={styles.content}>
            {monthlyData.length === 0 ? (
                <Text style={styles.emptyText}>No data for this month.</Text>
            ) : (
                monthlyData.map((item: any, index: number) => (
                    <View key={index} style={styles.monthlyCard}>
                        <View>
                            <Text style={styles.empName}>{item.firstName} {item.lastName}</Text>
                            <Text style={styles.empId}>{item.employeeNumber}</Text>
                        </View>
                        <View style={styles.monthlyStats}>
                            <View style={styles.monthStatItem}>
                                <Text style={[styles.monthStatVal, { color: Colors.dark.success }]}>{item.presentCount}</Text>
                                <Text style={styles.monthStatLabel}>P</Text>
                            </View>
                            <View style={styles.monthStatItem}>
                                <Text style={[styles.monthStatVal, { color: Colors.dark.error }]}>{item.absentCount}</Text>
                                <Text style={styles.monthStatLabel}>A</Text>
                            </View>
                        </View>
                    </View>
                ))
            )}
        </View>
    );

    const renderStockReport = () => (
        <View style={styles.content}>
            {stockStats ? (
                <>
                    <View style={styles.statsGrid}>
                        <View style={[styles.statCard, { width: width - 32 }]}>
                            <Text style={styles.statLabel}>Total Stock Items</Text>
                            <Text style={styles.statValue}>{stockStats.total}</Text>
                        </View>
                        <View style={styles.statCard}>
                            <Text style={styles.statLabel}>Low Stock</Text>
                            <Text style={[styles.statValue, { color: Colors.dark.error }]}>{stockStats.lowStock}</Text>
                        </View>
                        <View style={styles.statCard}>
                            <Text style={styles.statLabel}>Checked (Month)</Text>
                            <Text style={[styles.statValue, { color: Colors.dark.tint }]}>{stockStats.checkedThisMonth}</Text>
                        </View>
                    </View>

                    <Text style={[styles.sectionTitle, { marginTop: 24, marginBottom: 12 }]}>Category Breakdown</Text>
                    {stockStats.categoryStats.map((item: any, index: number) => (
                        <View key={index} style={styles.monthlyCard}>
                            <Text style={styles.empName}>{item.name}</Text>
                            <Text style={[styles.statValue, { fontSize: 18 }]}>{item.count} items</Text>
                        </View>
                    ))}
                </>
            ) : (
                <Text style={styles.emptyText}>Loading stock data...</Text>
            )}
        </View>
    );

    const renderContent = () => {
        switch (reportType) {
            case 'Daily': return renderDailyReport();
            case 'Monthly': return renderMonthlyReport();
            case 'Stock': return renderStockReport();
            default: return null;
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.tabToggle}>
                    <TouchableOpacity
                        style={[styles.toggleBtn, reportType === 'Daily' && styles.toggleActive]}
                        onPress={() => setReportType('Daily')}
                    >
                        <Text style={[styles.toggleText, reportType === 'Daily' && styles.toggleActiveText]}>Daily</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.toggleBtn, reportType === 'Monthly' && styles.toggleActive]}
                        onPress={() => setReportType('Monthly')}
                    >
                        <Text style={[styles.toggleText, reportType === 'Monthly' && styles.toggleActiveText]}>Monthly</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.toggleBtn, reportType === 'Stock' && styles.toggleActive]}
                        onPress={() => setReportType('Stock')}
                    >
                        <Text style={[styles.toggleText, reportType === 'Stock' && styles.toggleActiveText]}>Stock</Text>
                    </TouchableOpacity>
                </View>

                {reportType !== 'Stock' && (
                    <TouchableOpacity
                        style={styles.dateSelector}
                        onPress={() => setShowDatePicker(true)}
                    >
                        <MaterialIcons name="event" size={20} color={Colors.dark.tint} />
                        <Text style={styles.dateText}>
                            {reportType === 'Daily'
                                ? date.toDateString()
                                : date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                        </Text>
                        <MaterialIcons name="arrow-drop-down" size={24} color={Colors.dark.text} />
                    </TouchableOpacity>
                )}
            </View>

            {renderContent()}

            {showDatePicker && (
                <DateTimePicker
                    value={date}
                    mode="date"
                    display="default"
                    onChange={handleDateChange}
                    maximumDate={new Date()}
                />
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.dark.background,
    },
    header: {
        padding: 16,
    },
    tabToggle: {
        flexDirection: 'row',
        backgroundColor: Colors.dark.card,
        borderRadius: 12,
        padding: 4,
        marginBottom: 16,
    },
    toggleBtn: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 8,
    },
    toggleActive: {
        backgroundColor: Colors.dark.background,
        borderWidth: 1,
        borderColor: '#333',
    },
    toggleText: {
        color: '#9BA1A6',
        fontWeight: '600',
    },
    toggleActiveText: {
        color: Colors.dark.tint,
    },
    dateSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.dark.card,
        padding: 14,
        borderRadius: 12,
    },
    dateText: {
        color: Colors.dark.text,
        fontSize: 16,
        marginHorizontal: 12,
        fontWeight: '600',
    },
    content: {
        padding: 16,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    statCard: {
        backgroundColor: Colors.dark.card,
        borderRadius: 16,
        padding: 20,
        width: (width - 44) / 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    statLabel: {
        color: '#9BA1A6',
        fontSize: 14,
        marginBottom: 8,
    },
    statValue: {
        color: Colors.dark.text,
        fontSize: 24,
        fontWeight: 'bold',
    },
    sectionTitle: {
        color: Colors.dark.text,
        fontSize: 18,
        fontWeight: 'bold',
    },
    infoBox: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255,255,255,0.03)',
        padding: 16,
        borderRadius: 12,
        marginTop: 20,
        alignItems: 'center',
    },
    infoText: {
        color: '#666',
        fontSize: 12,
        marginLeft: 10,
        flex: 1,
    },
    monthlyCard: {
        backgroundColor: Colors.dark.card,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    empName: {
        color: Colors.dark.text,
        fontSize: 16,
        fontWeight: 'bold',
    },
    empId: {
        color: '#9BA1A6',
        fontSize: 12,
        marginTop: 2,
    },
    monthlyStats: {
        flexDirection: 'row',
        gap: 16,
    },
    monthStatItem: {
        alignItems: 'center',
    },
    monthStatVal: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    monthStatLabel: {
        color: '#666',
        fontSize: 10,
        marginTop: 2,
    },
    emptyText: {
        color: '#666',
        textAlign: 'center',
        marginTop: 40,
    }
});
