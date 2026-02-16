import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const StockCard = ({ item, onMarkChecked, onDelete, onEdit }) => {
    const isLowStock = item.quantity <= item.minThreshold;
    const statusColor = isLowStock ? '#FF5252' : '#00D09E';
    const statusText = isLowStock ? 'Low Stock' : 'In Stock';

    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <View style={styles.titleContainer}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.category}>{item.categoryName}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
                    <Text style={[styles.statusText, { color: statusColor }]}>{statusText}</Text>
                </View>
            </View>

            <View style={styles.statsRow}>
                <View style={styles.stat}>
                    <Text style={styles.statLabel}>Quantity</Text>
                    <Text style={[styles.statValue, { color: statusColor }]}>{item.quantity}</Text>
                </View>
                <View style={styles.stat}>
                    <Text style={styles.statLabel}>Min. Alert</Text>
                    <Text style={styles.statValue}>{item.minThreshold}</Text>
                </View>
                <View style={styles.stat}>
                    <Text style={styles.statLabel}>Checked</Text>
                    <Text style={styles.statValue}>{item.lastCheckedDate || 'Never'}</Text>
                </View>
            </View>

            {item.notes && (
                <Text style={styles.notes} numberOfLines={1}>{item.notes}</Text>
            )}

            <View style={styles.divider} />

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.actionButton, styles.markButton]}
                    onPress={() => onMarkChecked(item.id)}
                >
                    <MaterialCommunityIcons name="check-circle-outline" size={18} color="#00D09E" />
                    <Text style={styles.markButtonText}>Mark Checked</Text>
                </TouchableOpacity>

                <View style={styles.rightActions}>
                    <TouchableOpacity onPress={() => onEdit(item)} style={styles.iconAction}>
                        <MaterialCommunityIcons name="pencil" size={20} color="#888" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => onDelete(item.id)} style={styles.iconAction}>
                        <MaterialCommunityIcons name="delete" size={20} color="#FF5252" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    titleContainer: {
        flex: 1,
    },
    name: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    category: {
        color: '#888',
        fontSize: 12,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '700',
    },
    statsRow: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    stat: {
        flex: 1,
    },
    statLabel: {
        color: '#666',
        fontSize: 11,
        marginBottom: 2,
    },
    statValue: {
        color: '#FFF',
        fontSize: 15,
        fontWeight: '600',
    },
    notes: {
        color: '#AAA',
        fontSize: 12,
        fontStyle: 'italic',
        marginBottom: 12,
    },
    divider: {
        height: 1,
        backgroundColor: '#333',
        marginBottom: 12,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
    },
    markButton: {
        backgroundColor: 'rgba(0, 208, 158, 0.1)',
    },
    markButtonText: {
        color: '#00D09E',
        fontSize: 13,
        fontWeight: '600',
        marginLeft: 6,
    },
    rightActions: {
        flexDirection: 'row',
    },
    iconAction: {
        padding: 4,
        marginLeft: 12,
    },
});

export default StockCard;
