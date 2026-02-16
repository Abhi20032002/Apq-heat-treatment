import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import CategoryChip from '../../components/CategoryChip';
import StockCard from '../../components/StockCard';
import SummaryCard from '../../components/SummaryCard';
import * as StockRepo from '../../database/stockRepository';

const StockScreen = () => {
    const [loading, setLoading] = useState(true);
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [stats, setStats] = useState({ total: 0, lowStock: 0, checkedThisMonth: 0 });
    const [selectedCategory, setSelectedCategory] = useState('All');

    // Form States
    const [modalVisible, setModalVisible] = useState(false);
    const [catModalVisible, setCatModalVisible] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        categoryId: '',
        quantity: '',
        minThreshold: '',
        notes: ''
    });
    const [newCategoryName, setNewCategoryName] = useState('');

    const fetchData = async () => {
        try {
            setLoading(true);
            const [fetchedItems, fetchedCategories, fetchedStats] = await Promise.all([
                StockRepo.getAllStockItems(),
                StockRepo.getAllCategories(),
                StockRepo.getStockSummary()
            ]);
            setItems(fetchedItems);
            setCategories(fetchedCategories);
            setStats(fetchedStats);
        } catch (error) {
            console.error('Error fetching stock data:', error);
            Alert.alert('Error', 'Failed to load stock data');
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [])
    );

    const handleAddItem = () => {
        setEditingItem(null);
        setFormData({ name: '', categoryId: categories[0]?.id || '', quantity: '0', minThreshold: '0', notes: '' });
        setModalVisible(true);
    };

    const handleEditItem = (item) => {
        setEditingItem(item);
        setFormData({
            name: item.name,
            categoryId: item.categoryId.toString(),
            quantity: item.quantity.toString(),
            minThreshold: item.minThreshold.toString(),
            notes: item.notes || ''
        });
        setModalVisible(true);
    };

    const handleSaveItem = async () => {
        if (!formData.name || !formData.categoryId) {
            Alert.alert('Required', 'Name and Category are required');
            return;
        }

        try {
            if (editingItem) {
                await StockRepo.updateStockItem(
                    editingItem.id,
                    formData.name,
                    parseInt(formData.categoryId),
                    parseInt(formData.quantity) || 0,
                    parseInt(formData.minThreshold) || 0,
                    formData.notes
                );
            } else {
                await StockRepo.addStockItem(
                    formData.name,
                    parseInt(formData.categoryId),
                    parseInt(formData.quantity) || 0,
                    parseInt(formData.minThreshold) || 0,
                    formData.notes
                );
            }
            setModalVisible(false);
            fetchData();
        } catch (error) {
            Alert.alert('Error', 'Failed to save item');
        }
    };

    const handleDeleteItem = (id) => {
        Alert.alert(
            'Delete Item',
            'Are you sure you want to delete this item?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete', style: 'destructive', onPress: async () => {
                        await StockRepo.deleteStockItem(id);
                        fetchData();
                    }
                }
            ]
        );
    };

    const handleMarkChecked = async (id) => {
        await StockRepo.markItemChecked(id);
        fetchData();
    };

    const handleAddCategory = async () => {
        if (!newCategoryName.trim()) return;
        try {
            await StockRepo.addCategory(newCategoryName.trim());
            setNewCategoryName('');
            fetchData();
        } catch (error) {
            Alert.alert('Error', 'Category already exists or failed to add');
        }
    };

    const handleDeleteCategory = async (id) => {
        Alert.alert(
            'Delete Category',
            'Deleting this category will also remove all items in it. Continue?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete', style: 'destructive', onPress: async () => {
                        await StockRepo.deleteCategory(id);
                        fetchData();
                    }
                }
            ]
        );
    };

    const filteredItems = selectedCategory === 'All'
        ? items
        : items.filter(item => item.categoryName === selectedCategory);

    if (loading && items.length === 0) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#00D09E" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Stock Inventory</Text>
                <TouchableOpacity onPress={() => setCatModalVisible(true)}>
                    <MaterialCommunityIcons name="cog-outline" size={24} color="#00D09E" />
                </TouchableOpacity>
            </View>

            <View style={styles.statsContainer}>
                <SummaryCard
                    title="Total Items"
                    value={stats.total}
                    icon="package-variant-closed"
                    color="#00D09E"
                />
                <SummaryCard
                    title="Low Stock"
                    value={stats.lowStock}
                    icon="alert-circle-outline"
                    color="#FF5252"
                />
            </View>

            <View style={styles.filterContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
                    <CategoryChip
                        name="All"
                        active={selectedCategory === 'All'}
                        onPress={() => setSelectedCategory('All')}
                    />
                    {categories.map(cat => (
                        <CategoryChip
                            key={cat.id}
                            name={cat.name}
                            active={selectedCategory === cat.name}
                            onPress={() => setSelectedCategory(cat.name)}
                        />
                    ))}
                </ScrollView>
            </View>

            <FlatList
                data={filteredItems}
                keyExtractor={item => item.id.toString()}
                renderItem={({ item }) => (
                    <StockCard
                        item={item}
                        onMarkChecked={handleMarkChecked}
                        onDelete={handleDeleteItem}
                        onEdit={handleEditItem}
                    />
                )}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons name="package-variant" size={64} color="#333" />
                        <Text style={styles.emptyText}>No items found</Text>
                    </View>
                }
            />

            <TouchableOpacity style={styles.fab} onPress={handleAddItem}>
                <MaterialCommunityIcons name="plus" size={30} color="#000" />
            </TouchableOpacity>

            {/* Item Modal */}
            <Modal visible={modalVisible} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <Text style={styles.modalTitle}>{editingItem ? 'Edit Item' : 'Add New Item'}</Text>

                        <ScrollView style={styles.form}>
                            <Text style={styles.label}>Item Name*</Text>
                            <TextInput
                                style={styles.input}
                                value={formData.name}
                                onChangeText={text => setFormData({ ...formData, name: text })}
                                placeholder="e.g. Printer Paper"
                                placeholderTextColor="#666"
                            />

                            <Text style={styles.label}>Category*</Text>
                            <View style={styles.categoryGrid}>
                                {categories.map(cat => (
                                    <TouchableOpacity
                                        key={cat.id}
                                        style={[
                                            styles.catOption,
                                            formData.categoryId === cat.id.toString() && styles.catOptionActive
                                        ]}
                                        onPress={() => setFormData({ ...formData, categoryId: cat.id.toString() })}
                                    >
                                        <Text style={[
                                            styles.catOptionText,
                                            formData.categoryId === cat.id.toString() && styles.catOptionTextActive
                                        ]}>{cat.name}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <View style={styles.row}>
                                <View style={styles.col}>
                                    <Text style={styles.label}>Quantity</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={formData.quantity}
                                        onChangeText={text => setFormData({ ...formData, quantity: text })}
                                        keyboardType="numeric"
                                    />
                                </View>
                                <View style={styles.col}>
                                    <Text style={styles.label}>Min Threshold</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={formData.minThreshold}
                                        onChangeText={text => setFormData({ ...formData, minThreshold: text })}
                                        keyboardType="numeric"
                                    />
                                </View>
                            </View>

                            <Text style={styles.label}>Notes</Text>
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                value={formData.notes}
                                onChangeText={text => setFormData({ ...formData, notes: text })}
                                multiline
                                numberOfLines={3}
                            />
                        </ScrollView>

                        <View style={styles.modalFooter}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveItem}>
                                <Text style={styles.saveBtnText}>Save Item</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Categories Modal */}
            <Modal visible={catModalVisible} animationType="fade" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Manage Categories</Text>
                            <TouchableOpacity onPress={() => setCatModalVisible(false)}>
                                <MaterialCommunityIcons name="close" size={24} color="#888" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.addCatRow}>
                            <TextInput
                                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                                value={newCategoryName}
                                onChangeText={setNewCategoryName}
                                placeholder="New Category Name"
                                placeholderTextColor="#666"
                            />
                            <TouchableOpacity style={styles.addCatBtn} onPress={handleAddCategory}>
                                <MaterialCommunityIcons name="plus" size={24} color="#000" />
                            </TouchableOpacity>
                        </View>

                        <FlatList
                            data={categories}
                            keyExtractor={item => item.id.toString()}
                            style={{ maxHeight: 300 }}
                            renderItem={({ item }) => (
                                <View style={styles.catItem}>
                                    <Text style={styles.catItemName}>{item.name}</Text>
                                    <TouchableOpacity onPress={() => handleDeleteCategory(item.id)}>
                                        <MaterialCommunityIcons name="trash-can-outline" size={20} color="#FF5252" />
                                    </TouchableOpacity>
                                </View>
                            )}
                        />
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
        paddingTop: 60,
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: '#121212',
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    headerTitle: {
        color: '#FFF',
        fontSize: 24,
        fontWeight: 'bold',
    },
    statsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 14,
        marginBottom: 20,
    },
    filterContainer: {
        marginBottom: 16,
    },
    filterScroll: {
        paddingHorizontal: 20,
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 100,
    },
    emptyText: {
        color: '#666',
        fontSize: 16,
        marginTop: 12,
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        backgroundColor: '#00D09E',
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: '#1E1E1E',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 24,
        maxHeight: '85%',
    },
    modalTitle: {
        color: '#FFF',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    form: {
        marginBottom: 20,
    },
    label: {
        color: '#888',
        fontSize: 14,
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        color: '#FFF',
        padding: 12,
        fontSize: 16,
        marginBottom: 16,
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 16,
    },
    catOption: {
        backgroundColor: '#2A2A2A',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        marginRight: 8,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#333',
    },
    catOptionActive: {
        borderColor: '#00D09E',
        backgroundColor: 'rgba(0, 208, 158, 0.1)',
    },
    catOptionText: {
        color: '#888',
        fontSize: 13,
    },
    catOptionTextActive: {
        color: '#00D09E',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    col: {
        width: '48%',
    },
    modalFooter: {
        flexDirection: 'row',
        marginTop: 10,
    },
    cancelBtn: {
        flex: 1,
        paddingVertical: 14,
        alignItems: 'center',
    },
    saveBtn: {
        flex: 2,
        backgroundColor: '#00D09E',
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: 'center',
    },
    cancelBtnText: {
        color: '#888',
        fontSize: 16,
        fontWeight: '600',
    },
    saveBtnText: {
        color: '#000',
        fontSize: 16,
        fontWeight: 'bold',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    addCatRow: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    addCatBtn: {
        backgroundColor: '#00D09E',
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 10,
    },
    catItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#2A2A2A',
        padding: 14,
        borderRadius: 12,
        marginBottom: 10,
    },
    catItemName: {
        color: '#FFF',
        fontSize: 16,
    }
});

export default StockScreen;
