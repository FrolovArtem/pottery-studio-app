import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

interface FilterOption {
  id: string;
  label: string;
  value: string;
}

interface ProgramFilter extends FilterOption {
  description?: string;
}

interface MasterFilter extends FilterOption {
  rating: number;
}

interface AdvancedFiltersProps {
  programs: ProgramFilter[];
  masters: MasterFilter[];
  selectedProgram?: string;
  selectedMaster?: string;
  onProgramChange: (programId?: string) => void;
  onMasterChange: (masterId?: string) => void;
}

/**
 * Компонент расширенной фильтрации расписания
 */
const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({
  programs,
  masters,
  selectedProgram,
  selectedMaster,
  onProgramChange,
  onMasterChange,
}) => {
  const [showPrograms, setShowPrograms] = useState(false);
  const [showMasters, setShowMasters] = useState(false);

  const handleProgramSelect = (programId: string) => {
    if (selectedProgram === programId) {
      onProgramChange(undefined);
    } else {
      onProgramChange(programId);
    }
  };

  const handleMasterSelect = (masterId: string) => {
    if (selectedMaster === masterId) {
      onMasterChange(undefined);
    } else {
      onMasterChange(masterId);
    }
  };

  const clearAllFilters = () => {
    onProgramChange(undefined);
    onMasterChange(undefined);
  };

  const hasActiveFilters = selectedProgram || selectedMaster;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Фильтры</Text>
        {hasActiveFilters && (
          <TouchableOpacity onPress={clearAllFilters}>
            <Text style={styles.clearButton}>Очистить все</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Фильтр по программе */}
      <TouchableOpacity
        style={styles.filterSection}
        onPress={() => setShowPrograms(!showPrograms)}
      >
        <View style={styles.filterHeader}>
          <Text style={styles.filterTitle}>Программа</Text>
          <Text style={styles.filterToggle}>
            {showPrograms ? 'Скрыть' : 'Показать'}
          </Text>
        </View>
        {selectedProgram && (
          <Text style={styles.selectedFilter}>
            Выбрано: {programs.find(p => p.id === selectedProgram)?.label}
          </Text>
        )}
      </TouchableOpacity>

      {showPrograms && (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filterOptions}
        >
          <TouchableOpacity
            style={[
              styles.filterOption,
              !selectedProgram && styles.filterOptionSelected,
            ]}
            onPress={() => handleProgramSelect('')}
          >
            <Text
              style={[
                styles.filterOptionText,
                !selectedProgram && styles.filterOptionTextSelected,
              ]}
            >
              Все
            </Text>
          </TouchableOpacity>
          {programs.map(program => (
            <TouchableOpacity
              key={program.id}
              style={[
                styles.filterOption,
                selectedProgram === program.id && styles.filterOptionSelected,
              ]}
              onPress={() => handleProgramSelect(program.id)}
            >
              <Text
                style={[
                  styles.filterOptionText,
                  selectedProgram === program.id && styles.filterOptionTextSelected,
                ]}
              >
                {program.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Фильтр по мастеру */}
      <TouchableOpacity
        style={styles.filterSection}
        onPress={() => setShowMasters(!showMasters)}
      >
        <View style={styles.filterHeader}>
          <Text style={styles.filterTitle}>Мастер</Text>
          <Text style={styles.filterToggle}>
            {showMasters ? 'Скрыть' : 'Показать'}
          </Text>
        </View>
        {selectedMaster && (
          <Text style={styles.selectedFilter}>
            Выбрано: {masters.find(m => m.id === selectedMaster)?.label}
          </Text>
        )}
      </TouchableOpacity>

      {showMasters && (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filterOptions}
        >
          <TouchableOpacity
            style={[
              styles.filterOption,
              !selectedMaster && styles.filterOptionSelected,
            ]}
            onPress={() => handleMasterSelect('')}
          >
            <Text
              style={[
                styles.filterOptionText,
                !selectedMaster && styles.filterOptionTextSelected,
              ]}
            >
              Все
            </Text>
          </TouchableOpacity>
          {masters.map(master => (
            <TouchableOpacity
              key={master.id}
              style={[
                styles.filterOption,
                selectedMaster === master.id && styles.filterOptionSelected,
              ]}
              onPress={() => handleMasterSelect(master.id)}
            >
              <View style={styles.masterOption}>
                <Text
                  style={[
                    styles.filterOptionText,
                    selectedMaster === master.id && styles.filterOptionTextSelected,
                  ]}
                >
                  {master.label}
                </Text>
                <Text style={styles.masterRating}>★ {master.rating}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Активные фильтры */}
      {hasActiveFilters && (
        <View style={styles.activeFilters}>
          <Text style={styles.activeFiltersTitle}>Активные фильтры:</Text>
          <View style={styles.activeFiltersList}>
            {selectedProgram && (
              <View style={styles.activeFilterTag}>
                <Text style={styles.activeFilterText}>
                  {programs.find(p => p.id === selectedProgram)?.label}
                </Text>
                <TouchableOpacity onPress={() => onProgramChange(undefined)}>
                  <Text style={styles.removeFilter}>×</Text>
                </TouchableOpacity>
              </View>
            )}
            {selectedMaster && (
              <View style={styles.activeFilterTag}>
                <Text style={styles.activeFilterText}>
                  {masters.find(m => m.id === selectedMaster)?.label}
                </Text>
                <TouchableOpacity onPress={() => onMasterChange(undefined)}>
                  <Text style={styles.removeFilter}>×</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  clearButton: {
    fontSize: 14,
    color: '#8B4513',
    fontWeight: '600',
  },
  filterSection: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  filterToggle: {
    fontSize: 14,
    color: '#666',
  },
  selectedFilter: {
    fontSize: 14,
    color: '#8B4513',
    marginTop: 4,
    fontStyle: 'italic',
  },
  filterOptions: {
    marginTop: 8,
    marginBottom: 16,
  },
  filterOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  filterOptionSelected: {
    backgroundColor: '#8B4513',
    borderColor: '#8B4513',
  },
  filterOptionText: {
    fontSize: 14,
    color: '#666',
  },
  filterOptionTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  masterOption: {
    alignItems: 'center',
  },
  masterRating: {
    fontSize: 12,
    color: '#ff9800',
    marginTop: 2,
  },
  activeFilters: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  activeFiltersTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  activeFiltersList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  activeFilterTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f5e8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  activeFilterText: {
    fontSize: 14,
    color: '#2e7d32',
    marginRight: 6,
  },
  removeFilter: {
    fontSize: 18,
    color: '#2e7d32',
    fontWeight: 'bold',
  },
});

export default AdvancedFilters;