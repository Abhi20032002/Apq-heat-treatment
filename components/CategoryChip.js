import { StyleSheet, Text, TouchableOpacity } from 'react-native';

const CategoryChip = ({ name, active, onPress }) => {
    return (
        <TouchableOpacity
            style={[
                styles.chip,
                active ? styles.activeChip : styles.inactiveChip
            ]}
            onPress={onPress}
        >
            <Text style={[
                styles.text,
                active ? styles.activeText : styles.inactiveText
            ]}>
                {name}
            </Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 8,
        borderWidth: 1,
    },
    activeChip: {
        backgroundColor: '#00D09E',
        borderColor: '#00D09E',
    },
    inactiveChip: {
        backgroundColor: 'transparent',
        borderColor: '#333',
    },
    text: {
        fontSize: 14,
        fontWeight: '600',
    },
    activeText: {
        color: '#000',
    },
    inactiveText: {
        color: '#888',
    },
});

export default CategoryChip;
