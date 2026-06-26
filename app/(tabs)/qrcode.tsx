import { MaterialIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Sharing from 'expo-sharing';
import React, { useRef, useState } from 'react';
import {
    Alert,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import ViewShot from 'react-native-view-shot';
import Colors from '../../constants/Colors';

const { width } = Dimensions.get('window');
const QR_SIZE = width * 0.55;

const STATUS_OPTIONS = ['Accepted', 'Rejected', 'Under Inspection'];

const formatDate = (d: Date) => {
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
};

export default function QRCodeScreen() {
    const viewShotRef = useRef<any>(null);

    const [formData, setFormData] = useState({
        customer: '',
        invNo: '',
        quantityWeight: '',
        material: '',
        batchNo: '',
        lotNo: '',
    });
    const [date, setDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [status, setStatus] = useState('Accepted');
    const [qrGenerated, setQrGenerated] = useState(false);
    const [qrValue, setQrValue] = useState('');

    const updateField = (key: string, value: string) => {
        setFormData(prev => ({ ...prev, [key]: value }));
    };

    const handleDateChange = (_event: any, selectedDate?: Date) => {
        setShowDatePicker(false);
        if (selectedDate) {
            setDate(selectedDate);
        }
    };

    const validateForm = () => {
        if (!formData.customer.trim()) {
            Alert.alert('Required', 'Customer name is required');
            return false;
        }
        if (!formData.invNo.trim()) {
            Alert.alert('Required', 'Invoice number is required');
            return false;
        }
        if (!formData.material.trim()) {
            Alert.alert('Required', 'Material description is required');
            return false;
        }
        return true;
    };

    const handleGenerateQR = () => {
        if (!validateForm()) return;

        const qrData = JSON.stringify({
            Customer: formData.customer.trim(),
            INV_No: formData.invNo.trim(),
            Date: formatDate(date),
            Quantity_Weight: formData.quantityWeight.trim(),
            Material: formData.material.trim(),
            Batch_No: formData.batchNo.trim(),
            Lot_No: formData.lotNo.trim(),
            Status: status,
        });

        setQrValue(qrData);
        setQrGenerated(true);
    };

    const handleExportQR = async () => {
        try {
            if (viewShotRef.current) {
                const uri = await viewShotRef.current.capture();
                await Sharing.shareAsync(uri, {
                    mimeType: 'image/png',
                    dialogTitle: `QR Code - ${formData.invNo}`,
                });
            }
        } catch (error) {
            console.error('Export failed:', error);
            Alert.alert('Error', 'Failed to export QR code. Please try again.');
        }
    };

    const handleReset = () => {
        setFormData({
            customer: '',
            invNo: '',
            quantityWeight: '',
            material: '',
            batchNo: '',
            lotNo: '',
        });
        setDate(new Date());
        setStatus('Accepted');
        setQrGenerated(false);
        setQrValue('');
    };

    const renderForm = () => (
        <View style={styles.formContainer}>
            {/* Header */}
            <View style={styles.formHeader}>
                <MaterialIcons name="qr-code-2" size={28} color={Colors.dark.tint} />
                <View style={{ marginLeft: 12 }}>
                    <Text style={styles.formTitle}>TAG - DESPATCH</Text>
                    <Text style={styles.formSubtitle}>QF/ST/05</Text>
                </View>
            </View>

            {/* Customer */}
            <Text style={styles.label}>Customer *</Text>
            <TextInput
                style={styles.input}
                value={formData.customer}
                onChangeText={(t) => updateField('customer', t)}
                placeholder="e.g. ABC Ltd"
                placeholderTextColor="#555"
            />

            {/* INV No & Date - side by side */}
            <View style={styles.row}>
                <View style={styles.col}>
                    <Text style={styles.label}>INV. No. *</Text>
                    <TextInput
                        style={styles.input}
                        value={formData.invNo}
                        onChangeText={(t) => updateField('invNo', t)}
                        placeholder="e.g. INV-12345"
                        placeholderTextColor="#555"
                    />
                </View>
                <View style={styles.col}>
                    <Text style={styles.label}>Date</Text>
                    <TouchableOpacity
                        style={styles.dateInput}
                        onPress={() => setShowDatePicker(true)}
                    >
                        <Text style={styles.dateInputText}>{formatDate(date)}</Text>
                        <MaterialIcons name="event" size={20} color={Colors.dark.tint} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Quantity/Weight */}
            <Text style={styles.label}>Quantity / Weight</Text>
            <TextInput
                style={styles.input}
                value={formData.quantityWeight}
                onChangeText={(t) => updateField('quantityWeight', t)}
                placeholder="e.g. 250 Kg"
                placeholderTextColor="#555"
            />

            {/* Material */}
            <Text style={styles.label}>Material Description *</Text>
            <TextInput
                style={styles.input}
                value={formData.material}
                onChangeText={(t) => updateField('material', t)}
                placeholder="e.g. EN8 Shaft"
                placeholderTextColor="#555"
            />

            {/* Batch & Lot - side by side */}
            <View style={styles.row}>
                <View style={styles.col}>
                    <Text style={styles.label}>Batch No.</Text>
                    <TextInput
                        style={styles.input}
                        value={formData.batchNo}
                        onChangeText={(t) => updateField('batchNo', t)}
                        placeholder="e.g. B-101"
                        placeholderTextColor="#555"
                    />
                </View>
                <View style={styles.col}>
                    <Text style={styles.label}>Lot No.</Text>
                    <TextInput
                        style={styles.input}
                        value={formData.lotNo}
                        onChangeText={(t) => updateField('lotNo', t)}
                        placeholder="e.g. L-55"
                        placeholderTextColor="#555"
                    />
                </View>
            </View>

            {/* Status */}
            <Text style={styles.label}>Status</Text>
            <View style={styles.statusRow}>
                {STATUS_OPTIONS.map((opt) => (
                    <TouchableOpacity
                        key={opt}
                        style={[
                            styles.statusChip,
                            status === opt && styles.statusChipActive,
                            status === opt && opt === 'Accepted' && { borderColor: Colors.dark.success, backgroundColor: 'rgba(34, 197, 94, 0.12)' },
                            status === opt && opt === 'Rejected' && { borderColor: Colors.dark.error, backgroundColor: 'rgba(239, 68, 68, 0.12)' },
                            status === opt && opt === 'Under Inspection' && { borderColor: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.12)' },
                        ]}
                        onPress={() => setStatus(opt)}
                    >
                        <Text style={[
                            styles.statusChipText,
                            status === opt && opt === 'Accepted' && { color: Colors.dark.success },
                            status === opt && opt === 'Rejected' && { color: Colors.dark.error },
                            status === opt && opt === 'Under Inspection' && { color: '#f59e0b' },
                        ]}>
                            {opt}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Generate Button */}
            <TouchableOpacity style={styles.generateBtn} onPress={handleGenerateQR}>
                <MaterialIcons name="qr-code" size={22} color="#000" />
                <Text style={styles.generateBtnText}>Generate QR Code</Text>
            </TouchableOpacity>
        </View>
    );

    const renderQRResult = () => (
        <View style={styles.resultContainer}>
            {/* QR Code Display */}
            <ViewShot
                ref={viewShotRef}
                options={{ format: 'png', quality: 1.0 }}
                style={styles.qrCard}
            >
                {/* Printable card with white background */}
                <View style={styles.qrPrintArea}>
                    <Text style={styles.qrCardTitle}>APQ HEAT TREAT SERVICES</Text>
                    <Text style={styles.qrCardSubtitle}>TAG - DESPATCH (QF/ST/05)</Text>

                    <View style={styles.qrCodeWrapper}>
                        <QRCode
                            value={qrValue}
                            size={QR_SIZE}
                            backgroundColor="#FFFFFF"
                            color="#000000"
                        />
                    </View>

                    {/* Summary Info */}
                    <View style={styles.qrInfoGrid}>
                        <View style={styles.qrInfoRow}>
                            <Text style={styles.qrInfoLabel}>Customer</Text>
                            <Text style={styles.qrInfoValue}>{formData.customer}</Text>
                        </View>
                        <View style={styles.qrInfoRow}>
                            <Text style={styles.qrInfoLabel}>INV No.</Text>
                            <Text style={styles.qrInfoValue}>{formData.invNo}</Text>
                        </View>
                        <View style={styles.qrInfoRow}>
                            <Text style={styles.qrInfoLabel}>Date</Text>
                            <Text style={styles.qrInfoValue}>{formatDate(date)}</Text>
                        </View>
                        <View style={styles.qrInfoRow}>
                            <Text style={styles.qrInfoLabel}>Material</Text>
                            <Text style={styles.qrInfoValue}>{formData.material}</Text>
                        </View>
                        <View style={styles.qrInfoRow}>
                            <Text style={styles.qrInfoLabel}>Status</Text>
                            <Text style={[
                                styles.qrInfoValue,
                                status === 'Accepted' && { color: '#16a34a' },
                                status === 'Rejected' && { color: '#dc2626' },
                                status === 'Under Inspection' && { color: '#d97706' },
                            ]}>{status.toUpperCase()}</Text>
                        </View>
                    </View>
                </View>
            </ViewShot>

            {/* Action Buttons */}
            <View style={styles.actionRow}>
                <TouchableOpacity style={styles.exportBtn} onPress={handleExportQR}>
                    <MaterialIcons name="share" size={20} color="#000" />
                    <Text style={styles.exportBtnText}>Export Image</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
                    <MaterialIcons name="refresh" size={20} color="#fff" />
                    <Text style={styles.resetBtnText}>New QR</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                style={styles.container}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {!qrGenerated ? renderForm() : renderQRResult()}
            </ScrollView>

            {showDatePicker && (
                <DateTimePicker
                    value={date}
                    mode="date"
                    display="default"
                    onChange={handleDateChange}
                />
            )}
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.dark.background,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 40,
    },

    // Form
    formContainer: {
        backgroundColor: Colors.dark.card,
        borderRadius: 20,
        padding: 20,
    },
    formHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.dark.border,
    },
    formTitle: {
        color: Colors.dark.text,
        fontSize: 18,
        fontWeight: 'bold',
    },
    formSubtitle: {
        color: '#9BA1A6',
        fontSize: 12,
        marginTop: 2,
    },
    label: {
        color: '#9BA1A6',
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 6,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    input: {
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        color: '#FFF',
        padding: 14,
        fontSize: 15,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#333',
    },
    row: {
        flexDirection: 'row',
        gap: 12,
    },
    col: {
        flex: 1,
    },
    dateInput: {
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        padding: 14,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#333',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dateInputText: {
        color: '#FFF',
        fontSize: 15,
    },

    // Status chips
    statusRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 24,
    },
    statusChip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: '#333',
        backgroundColor: '#2A2A2A',
    },
    statusChipActive: {
        // colors applied inline per status
    },
    statusChipText: {
        color: '#9BA1A6',
        fontSize: 13,
        fontWeight: '600',
    },

    // Generate button
    generateBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.dark.tint,
        paddingVertical: 16,
        borderRadius: 14,
        gap: 10,
        shadowColor: Colors.dark.tint,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    generateBtnText: {
        color: '#000',
        fontSize: 16,
        fontWeight: 'bold',
    },

    // QR Result
    resultContainer: {
        alignItems: 'center',
    },
    qrCard: {
        width: '100%',
        borderRadius: 20,
        overflow: 'hidden',
    },
    qrPrintArea: {
        backgroundColor: '#FFFFFF',
        padding: 24,
        alignItems: 'center',
        borderRadius: 20,
    },
    qrCardTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1a1a1a',
        textAlign: 'center',
    },
    qrCardSubtitle: {
        fontSize: 13,
        fontWeight: '600',
        color: '#555',
        marginTop: 4,
        marginBottom: 20,
    },
    qrCodeWrapper: {
        padding: 16,
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 2,
    },

    // QR Info Grid
    qrInfoGrid: {
        width: '100%',
        borderTopWidth: 1,
        borderTopColor: '#e5e5e5',
        paddingTop: 16,
    },
    qrInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    qrInfoLabel: {
        fontSize: 13,
        color: '#888',
        fontWeight: '500',
    },
    qrInfoValue: {
        fontSize: 13,
        color: '#1a1a1a',
        fontWeight: '600',
        maxWidth: '60%',
        textAlign: 'right',
    },

    // Action buttons
    actionRow: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 20,
        width: '100%',
    },
    exportBtn: {
        flex: 2,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.dark.tint,
        paddingVertical: 16,
        borderRadius: 14,
        gap: 8,
        shadowColor: Colors.dark.tint,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    exportBtnText: {
        color: '#000',
        fontSize: 15,
        fontWeight: 'bold',
    },
    resetBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.dark.card,
        paddingVertical: 16,
        borderRadius: 14,
        gap: 8,
        borderWidth: 1,
        borderColor: Colors.dark.border,
    },
    resetBtnText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '600',
    },
});
