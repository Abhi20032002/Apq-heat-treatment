import { MaterialIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useEffect, useState } from 'react';
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import Colors from '../../constants/Colors';
import { getAllEmployees, getAttendanceByDateAndShift, markAttendance } from '../../database/repository';

export default function AttendanceScreen() {
    const [employees, setEmployees] = useState([]);
    const [attendanceData, setAttendanceData] = useState({});
    const [date, setDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [shift, setShift] = useState('Day'); // 'Day' | 'Night'

    useEffect(() => {
        loadInitialData();
    }, [date, shift]);

    const loadInitialData = async () => {
        try {
            const emps = await getAllEmployees();
            setEmployees(emps);

            const formattedDate = date.toISOString().split('T')[0];
            const attRecords = await getAttendanceByDateAndShift(formattedDate, shift);

            // Map records to status object { [employeeId]: status }
            const attMap = {};
            attRecords.forEach(record => {
                attMap[record.employeeId] = record.status;
            });
            setAttendanceData(attMap);
        } catch (e) {
            console.error(e);
        }
    };

    const handleDateChange = (event, selectedDate) => {
        setShowDatePicker(false);
        if (selectedDate) {
            setDate(selectedDate);
        }
    };

    const handleMarkStatus = async (employeeId, status) => {
        try {
            const formattedDate = date.toISOString().split('T')[0];
            await markAttendance(employeeId, formattedDate, shift, status);

            // Update local state
            setAttendanceData(prev => ({
                ...prev,
                [employeeId]: status
            }));
        } catch (e) {
            console.error(e);
        }
    };

    const renderAttendanceItem = ({ item }) => {
        const currentStatus = attendanceData[item.id];

        return (
            <View style={styles.card}>
                <View style={styles.empInfo}>
                    <Text style={styles.empName}>{item.firstName} {item.lastName}</Text>
                    <Text style={styles.empId}>{item.employeeNumber}</Text>
                </View>

                <View style={styles.actionGroup}>
                    <TouchableOpacity
                        style={[
                            styles.statusButton,
                            currentStatus === 'Present' && styles.presentActive
                        ]}
                        onPress={() => handleMarkStatus(item.id, 'Present')}
                    >
                        <Text style={[
                            styles.statusText,
                            currentStatus === 'Present' && styles.activeText
                        ]}>Present</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.statusButton,
                            currentStatus === 'Absent' && styles.absentActive
                        ]}
                        onPress={() => handleMarkStatus(item.id, 'Absent')}
                    >
                        <Text style={[
                            styles.statusText,
                            currentStatus === 'Absent' && styles.activeText
                        ]}>Absent</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Header Controls */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.dateSelector}
                    onPress={() => setShowDatePicker(true)}
                >
                    <MaterialIcons name="calendar-today" size={20} color={Colors.dark.tint} />
                    <Text style={styles.dateText}>{date.toDateString()}</Text>
                    <MaterialIcons name="arrow-drop-down" size={24} color={Colors.dark.text} />
                </TouchableOpacity>

                <View style={styles.shiftSelector}>
                    <TouchableOpacity
                        style={[styles.shiftOption, shift === 'Day' && styles.shiftActive]}
                        onPress={() => setShift('Day')}
                    >
                        <Text style={[styles.shiftText, shift === 'Day' && styles.shiftActiveText]}>Day</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.shiftOption, shift === 'Night' && styles.shiftActive]}
                        onPress={() => setShift('Night')}
                    >
                        <Text style={[styles.shiftText, shift === 'Night' && styles.shiftActiveText]}>Night</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {employees.length === 0 ? (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyText}>No employees found.</Text>
                    <Text style={styles.emptySubtext}>Add employees in the first tab to mark attendance.</Text>
                </View>
            ) : (
                <FlatList
                    data={employees}
                    renderItem={renderAttendanceItem}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.listContainer}
                />
            )}

            {showDatePicker && (
                <DateTimePicker
                    value={date}
                    mode="date"
                    display="default"
                    onChange={handleDateChange}
                    maximumDate={new Date()}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.dark.background,
    },
    header: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.dark.border,
    },
    dateSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.dark.card,
        padding: 12,
        borderRadius: 12,
        marginBottom: 16,
    },
    dateText: {
        color: Colors.dark.text,
        fontSize: 16,
        marginHorizontal: 12,
        fontWeight: '600',
    },
    shiftSelector: {
        flexDirection: 'row',
        backgroundColor: Colors.dark.card,
        borderRadius: 12,
        padding: 4,
    },
    shiftOption: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 8,
    },
    shiftActive: {
        backgroundColor: Colors.dark.tint,
    },
    shiftText: {
        color: '#9BA1A6',
        fontWeight: '600',
    },
    shiftActiveText: {
        color: '#fff',
    },
    listContainer: {
        padding: 16,
    },
    card: {
        backgroundColor: Colors.dark.card,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    empInfo: {
        flex: 1,
    },
    empName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.dark.text,
    },
    empId: {
        fontSize: 12,
        color: '#9BA1A6',
        marginTop: 2,
    },
    actionGroup: {
        flexDirection: 'row',
        gap: 8,
    },
    statusButton: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#333',
        minWidth: 80,
        alignItems: 'center',
    },
    presentActive: {
        backgroundColor: Colors.dark.success,
        borderColor: Colors.dark.success,
    },
    absentActive: {
        backgroundColor: Colors.dark.error,
        borderColor: Colors.dark.error,
    },
    statusText: {
        color: '#9BA1A6',
        fontSize: 12,
        fontWeight: 'bold',
    },
    activeText: {
        color: '#fff',
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyText: {
        color: Colors.dark.text,
        fontSize: 18,
        fontWeight: 'bold',
    },
    emptySubtext: {
        color: '#9BA1A6',
        textAlign: 'center',
        marginTop: 8,
    },
});
