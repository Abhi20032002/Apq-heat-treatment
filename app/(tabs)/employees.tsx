import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Colors from '../../constants/Colors';
import { addEmployee, deleteEmployee, getAllEmployees, getNextEmployeeId } from '../../database/repository';

export default function EmployeesScreen() {
    const [employees, setEmployees] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');

    useEffect(() => {
        loadEmployees();
    }, []);

    const loadEmployees = async () => {
        try {
            const data = await getAllEmployees();
            setEmployees(data);
        } catch (e) {
            console.error(e);
        }
    };

    const handleAddEmployee = async () => {
        if (!firstName || !lastName) {
            Alert.alert('Error', 'Please enter both first and last name');
            return;
        }

        try {
            const nextId = await getNextEmployeeId();
            const empNumber = `EMP${String(nextId).padStart(3, '0')}`;

            await addEmployee(firstName, lastName, empNumber);

            setFirstName('');
            setLastName('');
            setModalVisible(false);
            loadEmployees();
        } catch (e) {
            Alert.alert('Error', 'Failed to add employee. Employee Number might already exist.');
            console.error(e);
        }
    };

    const handleDelete = (id, name) => {
        Alert.alert(
            'Confirm Delete',
            `Are you sure you want to delete ${name}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        await deleteEmployee(id);
                        loadEmployees();
                    }
                }
            ]
        );
    };

    const renderEmployee = ({ item }) => (
        <View style={styles.card}>
            <View style={styles.cardLeft}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{item.firstName[0]}{item.lastName[0]}</Text>
                </View>
                <View>
                    <Text style={styles.empName}>{item.firstName} {item.lastName}</Text>
                    <Text style={styles.empId}>{item.employeeNumber}</Text>
                </View>
            </View>
            <TouchableOpacity onPress={() => handleDelete(item.id, `${item.firstName} ${item.lastName}`)}>
                <MaterialIcons name="delete-outline" size={24} color={Colors.dark.error} />
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            {employees.length === 0 ? (
                <View style={styles.emptyState}>
                    <MaterialIcons name="people-outline" size={80} color="#333" />
                    <Text style={styles.emptyText}>No employees added yet.</Text>
                    <Text style={styles.emptySubtext}>Tap the + button to add your first employee.</Text>
                </View>
            ) : (
                <FlatList
                    data={employees}
                    renderItem={renderEmployee}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.listContainer}
                />
            )}

            <TouchableOpacity
                style={styles.fab}
                onPress={() => setModalVisible(true)}
            >
                <MaterialIcons name="add" size={32} color="#fff" />
            </TouchableOpacity>

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        style={styles.modalContent}
                    >
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Add New Employee</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <MaterialIcons name="close" size={24} color={Colors.dark.text} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.form}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>First Name</Text>
                                <TextInput
                                    style={styles.input}
                                    value={firstName}
                                    onChangeText={setFirstName}
                                    placeholder="e.g. John"
                                    placeholderTextColor="#666"
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Last Name</Text>
                                <TextInput
                                    style={styles.input}
                                    value={lastName}
                                    onChangeText={setLastName}
                                    placeholder="e.g. Doe"
                                    placeholderTextColor="#666"
                                />
                            </View>

                            <TouchableOpacity style={styles.submitButton} onPress={handleAddEmployee}>
                                <Text style={styles.submitButtonText}>Add Employee</Text>
                            </TouchableOpacity>
                        </View>
                    </KeyboardAvoidingView>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.dark.background,
    },
    listContainer: {
        padding: 16,
        paddingBottom: 100,
    },
    card: {
        backgroundColor: Colors.dark.card,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    cardLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    avatarText: {
        color: Colors.dark.tint,
        fontSize: 18,
        fontWeight: 'bold',
    },
    empName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.dark.text,
    },
    empId: {
        fontSize: 14,
        color: '#9BA1A6',
        marginTop: 2,
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: Colors.dark.tint,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    emptyText: {
        color: Colors.dark.text,
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 20,
    },
    emptySubtext: {
        color: '#9BA1A6',
        fontSize: 16,
        textAlign: 'center',
        marginTop: 10,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: Colors.dark.background,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        minHeight: '60%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.dark.text,
    },
    form: {
        width: '100%',
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        color: Colors.dark.text,
        marginBottom: 8,
        fontSize: 14,
        fontWeight: '600',
    },
    input: {
        backgroundColor: Colors.dark.card,
        borderRadius: 12,
        padding: 16,
        color: Colors.dark.text,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#333',
    },
    submitButton: {
        backgroundColor: Colors.dark.tint,
        borderRadius: 12,
        padding: 18,
        alignItems: 'center',
        marginTop: 10,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
