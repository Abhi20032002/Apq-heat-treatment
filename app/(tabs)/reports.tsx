import { MaterialIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import Colors from '../../constants/Colors';
import { getAllEmployees, getDailyReport, getMonthlyAttendanceForPDF, getMonthlyReport } from '../../database/repository';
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

    // PDF report states
    const [showReportPicker, setShowReportPicker] = useState(false);
    const [reportDate, setReportDate] = useState(new Date());
    const [generating, setGenerating] = useState(false);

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

    const handleReportDateChange = (event: any, selectedDate?: Date) => {
        setShowReportPicker(false);
        if (selectedDate) {
            setReportDate(selectedDate);
            generatePDFReport(selectedDate);
        }
    };

    const formatShiftType = (shift: string) => {
        if (!shift) return 'Day Shift';
        if (shift === 'Day' || shift === 'Day Shift') return 'Day Shift';
        if (shift === 'Night' || shift === 'Night Shift') return 'Night Shift';
        return shift + ' Shift';
    };

    const generatePDFReport = async (selectedDate: Date) => {
        setGenerating(true);
        try {
            const yearMonth = selectedDate.toISOString().slice(0, 7);
            const data = await getMonthlyAttendanceForPDF(yearMonth);

            const monthName = selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            const today = new Date();
            const generatedDate = `${String(today.getDate()).padStart(2, '0')}-${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`;

            // Build table rows
            const tableRows = data.map((item: any) => `
                <tr>
                    <td style="padding: 10px 14px; border-bottom: 1px solid #ddd;">${item.employeeName}</td>
                    <td style="padding: 10px 14px; border-bottom: 1px solid #ddd; text-align: center;">${formatShiftType(item.shiftType)}</td>
                    <td style="padding: 10px 14px; border-bottom: 1px solid #ddd; text-align: center;">${item.attendanceCount} Days</td>
                </tr>
            `).join('');

            const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1">
                <style>
                    body {
                        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
                        margin: 40px;
                        color: #333;
                    }
                    h1 {
                        font-size: 26px;
                        font-weight: bold;
                        margin-bottom: 30px;
                        color: #1a1a1a;
                    }
                    h2 {
                        font-size: 18px;
                        font-weight: bold;
                        margin-bottom: 20px;
                        color: #1a1a1a;
                    }
                    .generated-date {
                        font-size: 13px;
                        color: #555;
                        margin-bottom: 20px;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-top: 10px;
                        margin-bottom: 40px;
                    }
                    th {
                        background-color: #d4d4a0;
                        color: #333;
                        padding: 12px 14px;
                        text-align: left;
                        font-size: 14px;
                        font-weight: 600;
                        border-bottom: 2px solid #bbb;
                    }
                    th:nth-child(2), th:nth-child(3) {
                        text-align: center;
                    }
                    td {
                        font-size: 14px;
                        color: #444;
                    }
                    tr:nth-child(even) {
                        background-color: #fafaf0;
                    }
                    tr:nth-child(odd) {
                        background-color: #ffffff;
                    }
                    .footer {
                        margin-top: 40px;
                        padding-top: 20px;
                        border-top: 1px solid #ddd;
                        font-size: 12px;
                        color: #777;
                    }
                </style>
            </head>
            <body>
                <h1>APQ Heat Treatment Services</h1>
                <h2>Monthly Employee Attendance Report - ${monthName}</h2>
                <p class="generated-date">Report Generated On: ${generatedDate}</p>
                
                <table>
                    <thead>
                        <tr>
                            <th>Employee Name</th>
                            <th>Shift Type</th>
                            <th>Monthly Attendance Count</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows.length > 0 ? tableRows : '<tr><td colspan="3" style="padding: 20px; text-align: center; color: #999;">No attendance data for this month.</td></tr>'}
                    </tbody>
                </table>

                <p class="footer">This is a system generated report from APQ Heat Treatment Attendance System.</p>
            </body>
            </html>
            `;

            const { uri } = await Print.printToFileAsync({ html });
            await Sharing.shareAsync(uri, {
                UTI: '.pdf',
                mimeType: 'application/pdf',
                dialogTitle: `Attendance Report - ${monthName}`,
            });
        } catch (e) {
            console.error('PDF generation error:', e);
            Alert.alert('Error', 'Failed to generate report. Please try again.');
        } finally {
            setGenerating(false);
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

            {/* Generate Report Button */}
            <TouchableOpacity
                style={styles.generateBtn}
                onPress={() => setShowReportPicker(true)}
                disabled={generating}
            >
                {generating ? (
                    <ActivityIndicator color="#fff" size="small" />
                ) : (
                    <>
                        <MaterialIcons name="picture-as-pdf" size={22} color="#fff" />
                        <Text style={styles.generateBtnText}>Generate Report</Text>
                    </>
                )}
            </TouchableOpacity>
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

            {showReportPicker && (
                <DateTimePicker
                    value={reportDate}
                    mode="date"
                    display="default"
                    onChange={handleReportDateChange}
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
    },
    generateBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.dark.tint,
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 12,
        marginTop: 20,
        gap: 10,
        shadowColor: Colors.dark.tint,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    generateBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
