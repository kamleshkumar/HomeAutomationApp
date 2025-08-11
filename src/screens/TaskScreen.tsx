import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  Pressable,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';

import {
  Card,
  Title,
  Paragraph,
  Button,
  Portal,
  Modal,
  TextInput,
  Chip,
  Switch,
  SegmentedButtons,
  IconButton,
  Text,
  Checkbox,
  List,
  Surface,
} from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import StorageService from '../services/StorageService';
import NotificationService from '../services/NotificationService';

interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

interface TaskForm {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  category: string;
  customCategory: string;
  dueDate: Date;
  reminder: {
    date: Date;
    time: Date;
    enabled: boolean;
  };
  recurring: 'none' | 'daily' | 'weekly' | 'monthly';
  checklist: ChecklistItem[];
  newChecklistItem: string;
  photos: string[];
}

interface Note {
  id: string;
  title: string;
  comment: string;
  urls: string[];
  tags: string[];
  category: string;
  photos: string[];
  reminder: {
    date: Date;
    time: Date;
    enabled: boolean;
  };
  recurring: 'none' | 'daily' | 'weekly' | 'monthly';
  checklist: ChecklistItem[];
  createdAt: Date;
}

interface Link {
  id: string;
  title: string;
  description: string;
  urls: string[];
  createdAt: string;
}

export default function TaskScreen({ navigation, route }) {
  const [activeModal, setActiveModal] = useState<'task' | 'note' | 'link' | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [pickerType, setPickerType] = useState<'dueDate' | 'reminderDate' | 'reminderTime'>('dueDate');
  const [activeTab, setActiveTab] = useState<'tasks' | 'notes' | 'links'>('tasks');
  const [tasks, setTasks] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [links, setLinks] = useState<any[]>([]);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  // Task form state
  const [taskForm, setTaskForm] = useState<TaskForm>({
    title: '',
    description: '',
    priority: 'medium',
    category: 'Personal',
    customCategory: '',
    dueDate: new Date(),
    reminder: {
      enabled: false,
      date: new Date(),
      time: new Date(),
    },
    recurring: 'none',
    checklist: [],
    newChecklistItem: '',
    photos: [],
  });

  // Note form state
  const [noteForm, setNoteForm] = useState({
    title: '',
    comment: '',
    urls: [] as string[],
    newUrl: '',
    tags: [] as string[],
    newTag: '',
    category: 'Personal',
    customCategory: '',
    photos: [] as string[],
    reminder: {
      enabled: false,
      date: new Date(),
      time: new Date(),
    },
    recurring: 'none' as const,
    checklist: [] as ChecklistItem[],
  });

  // Link form state
  const [linkForm, setLinkForm] = useState({
    title: '',
    description: '',
    urls: [] as string[],
    newUrl: '',
  });

  // Checklist states
  const [newChecklistItem, setNewChecklistItem] = useState('');

  const [categories, setCategories] = useState(['Personal', 'Work', 'Health', 'Shopping', 'Home', 'Other']);

  // Enhanced listing features
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [showActionDrawer, setShowActionDrawer] = useState(false);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [showChecklistInput, setShowChecklistInput] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);



  // Load existing data on component mount
  useEffect(() => {
    loadData();
    // Initialize notification service
    NotificationService.configure();
  }, []);

  useEffect(() => {
    if (route.params?.showAddMenu) {
      setShowAddMenu(true);
      navigation.setParams({ showAddMenu: false });
    }
  }, [route.params?.showAddMenu]);

  const loadData = async () => {
    try {
      const [tasksData, notesData, linksData] = await Promise.all([
        StorageService.getTasks(),
        StorageService.getNotes(),
        StorageService.getLinks(),
      ]);
      setTasks(tasksData);
      setNotes(notesData);
      setLinks(linksData);
      console.log('Loaded data:', { tasks: tasksData.length, notes: notesData.length, links: linksData.length });
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const formatTime = (date: Date) => {
    return date.toTimeString().slice(0, 5);
  };

  // Filter and search functions
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || task.room === selectedCategory;
    const matchesPriority = selectedPriority === 'all' || task.priority === selectedPriority;
    return matchesSearch && matchesCategory && matchesPriority;
  });

  const toggleTaskSelection = (taskId: string) => {
    const newSelected = new Set(selectedTasks);
    if (newSelected.has(taskId)) {
      newSelected.delete(taskId);
    } else {
      newSelected.add(taskId);
    }
    setSelectedTasks(newSelected);
  };

  const selectAllTasks = () => {
    if (selectedTasks.size === filteredTasks.length) {
      setSelectedTasks(new Set());
    } else {
      setSelectedTasks(new Set(filteredTasks.map(task => task.id)));
    }
  };

  const bulkDeleteTasks = async () => {
    if (selectedTasks.size === 0) return;
    
    Alert.alert(
      'Delete Tasks',
      `Are you sure you want to delete ${selectedTasks.size} task(s)?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updatedTasks = tasks.filter(task => !selectedTasks.has(task.id));
            await StorageService.saveTasks(updatedTasks);
            setTasks(updatedTasks);
            setSelectedTasks(new Set());
            setIsSelectionMode(false);
            Alert.alert('Success', `${selectedTasks.size} task(s) deleted successfully!`);
          }
        }
      ]
    );
  };

  const bulkCompleteTasks = async () => {
    if (selectedTasks.size === 0) return;
    
    const updatedTasks = tasks.map(task => 
      selectedTasks.has(task.id) ? { ...task, completed: true } : task
    );
    await StorageService.saveTasks(updatedTasks);
    setTasks(updatedTasks);
    setSelectedTasks(new Set());
    setIsSelectionMode(false);
    Alert.alert('Success', `${selectedTasks.size} task(s) marked as completed!`);
  };

  const bulkSnoozeTasks = async () => {
    if (selectedTasks.size === 0) return;
    
    Alert.alert(
      'Snooze Tasks',
      'Select snooze duration:',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: '5 minutes', onPress: () => snoozeSelectedTasks(5) },
        { text: '15 minutes', onPress: () => snoozeSelectedTasks(15) },
        { text: '1 hour', onPress: () => snoozeSelectedTasks(60) },
      ]
    );
  };

  const snoozeSelectedTasks = async (minutes: number) => {
    for (const taskId of selectedTasks) {
      await NotificationService.snoozeNotification(`task_${taskId}`, minutes);
    }
    setSelectedTasks(new Set());
    setIsSelectionMode(false);
    Alert.alert('Success', `${selectedTasks.size} task(s) snoozed for ${minutes} minutes!`);
  };

  const handleLongPress = (item: any, type: 'task' | 'note' | 'link') => {
    setSelectedItem(item);
    setShowActionDrawer(true);
  };

  const snoozeTask = async (task: any, minutes: number) => {
    await NotificationService.snoozeNotification(`task_${task.id}`, minutes);
    Alert.alert('Success', `Task snoozed for ${minutes} minutes!`);
  };

  const completeTask = async (task: any) => {
    const updatedTasks = tasks.map(t => 
      t.id === task.id ? { ...t, completed: true } : t
    );
    await StorageService.saveTasks(updatedTasks);
    setTasks(updatedTasks);
    Alert.alert('Success', 'Task marked as completed!');
  };

  const addChecklistItem = () => {
    if (!newChecklistItem.trim()) return;
    
    const newItem: ChecklistItem = {
      id: Date.now().toString(),
      text: newChecklistItem.trim(),
      completed: false,
    };
    
    if (activeModal === 'task') {
      setTaskForm({
        ...taskForm,
        checklist: [...taskForm.checklist, newItem],
      });
    } else if (activeModal === 'note') {
      setNoteForm({
        ...noteForm,
        checklist: [...noteForm.checklist, newItem],
      });
    }
    setNewChecklistItem('');
  };

  const toggleChecklistItem = async (itemId: string) => {
    if (activeModal === 'task') {
      const updatedChecklist = taskForm.checklist.map(item =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      );
      
      setTaskForm({ ...taskForm, checklist: updatedChecklist });

      // If in view mode, update the original task
      if (!isEditMode && editingItem) {
        const updatedTask = { ...editingItem, checklist: updatedChecklist };
        const updatedTasks = tasks.map(t => t.id === editingItem.id ? updatedTask : t);
        await StorageService.saveTasks(updatedTasks);
        setTasks(updatedTasks);
        setEditingItem(updatedTask);
      }
    } else if (activeModal === 'note') {
      const updatedChecklist = noteForm.checklist.map(item =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      );
      
      setNoteForm({ ...noteForm, checklist: updatedChecklist });

      // If in view mode, update the original note
      if (!isEditMode && editingItem) {
        const updatedNote = { ...editingItem, checklist: updatedChecklist };
        const updatedNotes = notes.map(n => n.id === editingItem.id ? updatedNote : n);
        await StorageService.saveNotes(updatedNotes);
        setNotes(updatedNotes);
        setEditingItem(updatedNote);
      }
    }
  };

  const removeChecklistItem = (itemId: string) => {
    if (activeModal === 'task') {
      const updatedChecklist = taskForm.checklist.filter(item => item.id !== itemId);
      setTaskForm({ ...taskForm, checklist: updatedChecklist });
    } else if (activeModal === 'note') {
      const updatedChecklist = noteForm.checklist.filter(item => item.id !== itemId);
      setNoteForm({ ...noteForm, checklist: updatedChecklist });
    }
  };

  const addUrl = () => {
    if (activeModal === 'note' && noteForm.newUrl.trim()) {
      setNoteForm({
        ...noteForm,
        urls: [...noteForm.urls, noteForm.newUrl.trim()],
        newUrl: '',
      });
    } else if (activeModal === 'link' && linkForm.newUrl.trim()) {
      setLinkForm({
        ...linkForm,
        urls: [...linkForm.urls, linkForm.newUrl.trim()],
        newUrl: '',
      });
    }
  };

  const removeUrl = (index: number) => {
    if (activeModal === 'note') {
      const updatedUrls = noteForm.urls.filter((_, i) => i !== index);
      setNoteForm({ ...noteForm, urls: updatedUrls });
    } else if (activeModal === 'link') {
      const updatedUrls = linkForm.urls.filter((_, i) => i !== index);
      setLinkForm({ ...linkForm, urls: updatedUrls });
    }
  };

  const addTag = () => {
    if (noteForm.newTag.trim()) {
      setNoteForm({
        ...noteForm,
        tags: [...noteForm.tags, noteForm.newTag.trim()],
        newTag: '',
      });
    }
  };

  const removeTag = (index: number) => {
    const updatedTags = noteForm.tags.filter((_, i) => i !== index);
    setNoteForm({ ...noteForm, tags: updatedTags });
  };

  const addCustomCategory = () => {
    if (activeModal === 'task' && taskForm.customCategory.trim()) {
      const newCategory = taskForm.customCategory.trim();
      if (!categories.includes(newCategory)) {
        setCategories([...categories, newCategory]);
      }
      setTaskForm({ ...taskForm, category: newCategory, customCategory: '' });
      setShowCustomCategory(false);
    } else if (activeModal === 'note' && noteForm.customCategory.trim()) {
      const newCategory = noteForm.customCategory.trim();
      if (!categories.includes(newCategory)) {
        setCategories([...categories, newCategory]);
      }
      setNoteForm({ ...noteForm, category: newCategory, customCategory: '' });
      setShowCustomCategory(false);
    }
  };

  // View, Edit, Delete functions
  const viewItem = (item: any, type: 'task' | 'note' | 'link') => {
    setEditingItem(item);
    setIsEditMode(false);
    setActiveModal(type);
    
    // Populate forms for view mode so checklist can be interactive
    if (type === 'task') {
      setTaskForm({
        title: item.title || '',
        description: item.description || '',
        priority: item.priority || 'medium',
        category: item.room || 'Personal',
        customCategory: '',
        dueDate: item.dueDate ? new Date(item.dueDate) : new Date(),
        reminder: {
          enabled: item.reminder?.enabled || false,
          date: item.reminder?.date ? new Date(item.reminder.date) : new Date(),
          time: item.reminder?.time ? new Date(item.reminder.time) : new Date(),
        },
        recurring: item.recurring || 'none',
        checklist: item.checklist || [],
        newChecklistItem: '',
        photos: item.photos || [],
      });
    } else if (type === 'note') {
      setNoteForm({
        title: item.title || '',
        comment: item.comment || '',
        urls: item.urls || [],
        tags: item.tags || [],
        category: item.category || 'Personal',
        customCategory: '',
        photos: item.photos || [],
        reminder: {
          enabled: item.reminder?.enabled || false,
          date: item.reminder?.date ? new Date(item.reminder.date) : new Date(),
          time: item.reminder?.time ? new Date(item.reminder.time) : new Date(),
        },
        recurring: item.recurring || 'none',
        checklist: item.checklist || [],
        newUrl: '',
        newTag: '',
      });
    }
  };

  const editItem = (item: any, type: 'task' | 'note' | 'link') => {
    setEditingItem(item);
    setIsEditMode(true);
    
    if (type === 'task') {
      setTaskForm({
        title: item.title || '',
        description: item.description || '',
        priority: item.priority || 'medium',
        category: item.room || 'Personal',
        customCategory: '',
        dueDate: item.dueDate ? new Date(item.dueDate) : new Date(),
        reminder: {
          enabled: item.reminder?.enabled || false,
          date: item.reminder?.date ? new Date(item.reminder.date) : new Date(),
          time: item.reminder?.time ? new Date(item.reminder.time) : new Date(),
        },
        recurring: item.recurring || 'none',
        checklist: item.checklist || [],
        newChecklistItem: '',
        photos: item.photos || [],
      });
    } else if (type === 'note') {
      setNoteForm({
        title: item.title || '',
        comment: item.comment || '',
        urls: item.urls || [],
        tags: item.tags || [],
        category: item.category || 'Personal',
        customCategory: '',
        photos: item.photos || [],
        reminder: {
          enabled: item.reminder?.enabled || false,
          date: item.reminder?.date ? new Date(item.reminder.date) : new Date(),
          time: item.reminder?.time ? new Date(item.reminder.time) : new Date(),
        },
        recurring: item.recurring || 'none',
        checklist: item.checklist || [],
        newUrl: '',
        newTag: '',
      });
    } else if (type === 'link') {
      setLinkForm({
        title: item.title || '',
        description: item.description || '',
        urls: item.urls || [],
        newUrl: '',
      });
    }
    
    setActiveModal(type);
  };

  const deleteItem = async (item: any, type: 'task' | 'note' | 'link') => {
    Alert.alert(
      'Delete Item',
      `Are you sure you want to delete "${item.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (type === 'task') {
                const updatedTasks = tasks.filter(t => t.id !== item.id);
                await StorageService.saveTasks(updatedTasks);
                setTasks(updatedTasks);
              } else if (type === 'note') {
                const updatedNotes = notes.filter(n => n.id !== item.id);
                await StorageService.saveNotes(updatedNotes);
                setNotes(updatedNotes);
              } else if (type === 'link') {
                const updatedLinks = links.filter(l => l.id !== item.id);
                await StorageService.saveLinks(updatedLinks);
                setLinks(updatedLinks);
              }
              Alert.alert('Success', 'Item deleted successfully!');
            } catch (error: any) {
              console.error('Error deleting item:', error);
              Alert.alert('Error', `Failed to delete item: ${error?.message || 'Unknown error'}`);
            }
          }
        }
      ]
    );
  };

  const saveTask = async () => {
    console.log('=== SAVE TASK DEBUG START ===');
    console.log('Task form data:', JSON.stringify(taskForm, null, 2));
    
    if (!taskForm.title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    try {
      const existingTasks = await StorageService.getTasks();
      let updatedTasks;
      let taskToSave;

      if (isEditMode && editingItem) {
        // Update existing task
        taskToSave = {
          ...editingItem,
          title: taskForm.title,
          description: taskForm.description,
          priority: taskForm.priority,
          dueDate: taskForm.dueDate,
          room: taskForm.category,
          reminder: taskForm.reminder,
          recurring: taskForm.recurring,
        };
        updatedTasks = existingTasks.map(t => t.id === editingItem.id ? taskToSave : t);
      } else {
        // Create new task
        taskToSave = {
          id: Date.now().toString(),
          title: taskForm.title,
          description: taskForm.description,
          completed: false,
          priority: taskForm.priority,
          dueDate: taskForm.dueDate,
          createdAt: new Date(),
          room: taskForm.category,
          reminder: taskForm.reminder,
          recurring: taskForm.recurring,
        };
        updatedTasks = [...existingTasks, taskToSave];
      }

      console.log('Saving tasks...');
      await StorageService.saveTasks(updatedTasks);
      console.log('Task saved successfully!');

      // Schedule notification if reminder is enabled
      if (taskForm.reminder.enabled) {
        console.log('Scheduling reminder for task:', taskToSave);
        console.log('Reminder data:', taskToSave.reminder);
        
        // Check if reminder time is in the future
        const scheduledDate = new Date(taskForm.reminder.date);
        const timeDate = new Date(taskForm.reminder.time);
        scheduledDate.setHours(timeDate.getHours(), timeDate.getMinutes(), 0, 0);
        
        if (scheduledDate <= new Date()) {
          Alert.alert(
            'Invalid Reminder Time',
            'The reminder time you selected is in the past. Please select a future time for the reminder.',
            [{ text: 'OK' }]
          );
          return;
        }
        
        await NotificationService.scheduleTaskReminder(taskToSave);
        console.log('Task reminder scheduled');
      }

      // Refresh data
      await loadData();
      
      // Reset form and modal
      setTaskForm({
        title: '',
        description: '',
        priority: 'medium',
        category: 'Personal',
        customCategory: '',
        dueDate: new Date(),
        reminder: {
          enabled: false,
          date: new Date(),
          time: new Date(),
        },
        recurring: 'none',
        checklist: [],
        newChecklistItem: '',
      });
      setEditingItem(null);
      setIsEditMode(false);
      setActiveModal(null);
      
      Alert.alert('Success', isEditMode ? 'Task updated successfully!' : 'Task added successfully!');
    } catch (error: any) {
      console.error('=== SAVE TASK ERROR ===');
      console.error('Error details:', error);
      Alert.alert('Error', `Failed to save task: ${error?.message || 'Unknown error'}`);
    }
    console.log('=== SAVE TASK DEBUG END ===');
  };

  const saveNote = async () => {
    if (!noteForm.title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    const newNote: Note = {
      id: Date.now().toString(),
      title: noteForm.title,
      comment: noteForm.comment,
      urls: noteForm.urls,
      tags: noteForm.tags,
      category: noteForm.category,
      photos: noteForm.photos,
      reminder: {
        enabled: noteForm.reminder.enabled,
        date: noteForm.reminder.date,
        time: noteForm.reminder.time,
      },
      recurring: noteForm.recurring,
      checklist: noteForm.checklist,
      createdAt: new Date(),
    };

    try {
      const existingNotes = await StorageService.getNotes();
      await StorageService.saveNotes([...existingNotes, newNote]);
      
      // Schedule notification if reminder is enabled
      if (noteForm.reminder.enabled) {
        // Check if reminder time is in the future
        const scheduledDate = new Date(noteForm.reminder.date);
        const timeDate = new Date(noteForm.reminder.time);
        scheduledDate.setHours(timeDate.getHours(), timeDate.getMinutes(), 0, 0);
        
        if (scheduledDate <= new Date()) {
          Alert.alert(
            'Invalid Reminder Time',
            'The reminder time you selected is in the past. Please select a future time for the reminder.',
            [{ text: 'OK' }]
          );
          return;
        }
        
        await NotificationService.scheduleNoteReminder(newNote);
        console.log('Note reminder scheduled');
      }
      
      // Refresh data
      await loadData();
      
      // Reset form
      setNoteForm({
        title: '',
        comment: '',
        urls: [],
        newUrl: '',
        tags: [],
        newTag: '',
        category: 'Personal',
        customCategory: '',
        photos: [],
        reminder: {
          enabled: false,
          date: new Date(),
          time: new Date(),
        },
        recurring: 'none',
        checklist: [],
      });
      setActiveModal(null);
      Alert.alert('Success', 'Note added successfully!');
    } catch (error) {
      console.error('Error saving note:', error);
      Alert.alert('Error', 'Failed to save note');
    }
  };

  const saveLink = async () => {
    if (!linkForm.title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    if (linkForm.urls.length === 0) {
      Alert.alert('Error', 'Please add at least one URL');
      return;
    }

    const newLink: Link = {
      id: Date.now().toString(),
      title: linkForm.title,
      description: linkForm.description,
      urls: linkForm.urls,
      createdAt: new Date().toISOString(),
    };

    try {
      const existingLinks = await StorageService.getLinks();
      await StorageService.saveLinks([...existingLinks, newLink]);
      
      // Refresh data
      await loadData();
      
      // Reset form
      setLinkForm({
        title: '',
        description: '',
        urls: [],
        newUrl: '',
      });
      setActiveModal(null);
      Alert.alert('Success', 'Link added successfully!');
    } catch (error) {
      console.error('Error saving link:', error);
      Alert.alert('Error', 'Failed to save link');
    }
  };

  const renderTaskModal = () => (
    <Modal
      visible={activeModal === 'task'}
      onDismiss={() => {
        setActiveModal(null);
        setEditingItem(null);
        setIsEditMode(false);
      }}
      contentContainerStyle={styles.modal}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Title>{isEditMode ? 'Edit Task' : editingItem ? 'View Task' : 'Add Task'}</Title>
        </View>
        <ScrollView style={styles.modalScrollView}>
          <TextInput
            label="Title"
            value={taskForm.title}
            onChangeText={(text) => setTaskForm({ ...taskForm, title: text })}
            style={styles.input}
            disabled={!isEditMode && editingItem}
          />
        
                  <TextInput
            label="Description"
            value={taskForm.description}
            onChangeText={(text) => setTaskForm({ ...taskForm, description: text })}
            multiline
            style={styles.input}
            disabled={!isEditMode && editingItem}
          />
        
        <SegmentedButtons
          value={taskForm.priority}
          onValueChange={(value) => setTaskForm({ ...taskForm, priority: value as any })}
          buttons={[
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
          ]}
          style={styles.segmentedButtons}
        />
        
        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>Category</Text>
          <View style={styles.categoryRow}>
            <Picker
              selectedValue={taskForm.category}
              onValueChange={(value) => setTaskForm({ ...taskForm, category: value })}
              style={styles.categoryPicker}
            >
              {categories.map(cat => (
                <Picker.Item key={cat} label={cat} value={cat} />
              ))}
            </Picker>
            <IconButton
              icon="plus"
              size={24}
              iconColor="#2196F3"
              onPress={() => setShowCustomCategory(true)}
            />
          </View>
          {showCustomCategory && (
            <View style={styles.customCategorySection}>
              <TextInput
                label="Custom Category"
                value={taskForm.customCategory}
                onChangeText={(text) => setTaskForm({ ...taskForm, customCategory: text })}
                style={styles.customCategoryInput}
              />
              <Button mode="outlined" onPress={addCustomCategory}>Add</Button>
            </View>
          )}
        </View>
        
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => {
            setPickerType('dueDate');
            setShowDatePicker(true);
          }}
        >
          <Text>Due Date: {formatDate(taskForm.dueDate)}</Text>
        </TouchableOpacity>
        
        <View style={styles.reminderSection}>
          <View style={styles.reminderHeader}>
            <Text>Set Reminder</Text>
            <Switch
              value={taskForm.reminder.enabled}
              onValueChange={(value) => setTaskForm({
                ...taskForm,
                reminder: { ...taskForm.reminder, enabled: value }
              })}
            />
          </View>
          {taskForm.reminder.enabled && (
            <View>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => {
                  setPickerType('reminderDate');
                  setShowDatePicker(true);
                }}
              >
                <Text>Reminder Date: {formatDate(taskForm.reminder.date)}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => {
                  setPickerType('reminderTime');
                  setShowTimePicker(true);
                }}
              >
                <Text>Reminder Time: {formatTime(taskForm.reminder.time)}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
        
        <SegmentedButtons
          value={taskForm.recurring}
          onValueChange={(value) => setTaskForm({ ...taskForm, recurring: value as any })}
          buttons={[
            { value: 'none', label: 'No Repeat' },
            { value: 'daily', label: 'Daily' },
            { value: 'weekly', label: 'Weekly' },
            { value: 'monthly', label: 'Monthly' },
          ]}
          style={styles.recurringButtons}
        />
        
        <View style={styles.checklistSection}>
          <View style={styles.checklistHeader}>
            <Text style={styles.sectionTitle}>Checklist</Text>
            <IconButton
              icon="plus"
              size={24}
              iconColor="#2196F3"
              onPress={() => setShowChecklistInput(true)}
            />
          </View>
          {showChecklistInput && (
            <View style={styles.checklistInput}>
              <TextInput
                label="Add checklist item"
                value={newChecklistItem}
                onChangeText={setNewChecklistItem}
                style={styles.checklistTextInput}
              />
              <IconButton icon="plus" onPress={() => {
                addChecklistItem();
                setShowChecklistInput(false);
              }} />
            </View>
          )}
        
                </View>
        
        {taskForm.checklist.map((item, index) => (
          <View key={index} style={styles.checklistItem}>
            <Checkbox
              status={item.completed ? 'checked' : 'unchecked'}
              onPress={() => toggleChecklistItem(item.id)}
            />
            <Text style={[styles.checklistText, item.completed && styles.completedText]}>
              {item.text}
            </Text>
            <IconButton
              icon="delete"
              size={16}
              onPress={() => removeChecklistItem(item.id)}
            />
          </View>
        ))}
        </ScrollView>
        
        <View style={styles.modalActions}>
          <Button onPress={() => setActiveModal(null)}>
            {editingItem ? 'Close' : 'Cancel'}
          </Button>
          {(!editingItem || isEditMode) && (
            <Button mode="contained" onPress={saveTask}>
              {isEditMode ? 'Update Task' : 'Save Task'}
            </Button>
          )}
        </View>
      </View>
    </Modal>
  );

  const renderNoteModal = () => (
    <Modal
      visible={activeModal === 'note'}
      onDismiss={() => setActiveModal(null)}
      contentContainerStyle={styles.modal}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Title>{editingItem ? 'View Note' : 'Add Note'}</Title>
        </View>
        <ScrollView style={styles.modalScrollView}>
        
        <TextInput
          label="Title"
          value={noteForm.title}
          onChangeText={(text) => setNoteForm({ ...noteForm, title: text })}
          style={styles.input}
        />
        
        <TextInput
          label="Comment"
          value={noteForm.comment}
          onChangeText={(text) => setNoteForm({ ...noteForm, comment: text })}
          multiline
          numberOfLines={4}
          style={styles.input}
        />
        
        <Title style={styles.sectionTitle}>URLs</Title>
        <View style={styles.urlInput}>
          <TextInput
            label="Add URL"
            value={noteForm.newUrl}
            onChangeText={(text) => setNoteForm({ ...noteForm, newUrl: text })}
            style={styles.urlTextInput}
          />
          <IconButton icon="plus" onPress={addUrl} />
        </View>
        
        {noteForm.urls.map((url, index) => (
          <View key={index} style={styles.urlItem}>
            <Text style={styles.urlText}>{url}</Text>
            <IconButton icon="delete" size={16} onPress={() => removeUrl(index)} />
          </View>
        ))}
        
        <Title style={styles.sectionTitle}>Tags</Title>
        <View style={styles.tagInput}>
          <TextInput
            label="Add Tag"
            value={noteForm.newTag}
            onChangeText={(text) => setNoteForm({ ...noteForm, newTag: text })}
            style={styles.tagTextInput}
          />
          <IconButton icon="plus" onPress={addTag} />
        </View>
        
        <View style={styles.tagsContainer}>
          {noteForm.tags.map((tag, index) => (
            <Chip key={index} mode="outlined" onPress={() => removeTag(index)}>
              {tag}
            </Chip>
          ))}
        </View>
        
        <View style={styles.categorySection}>
          <SegmentedButtons
            value={noteForm.category}
            onValueChange={(value) => setNoteForm({ ...noteForm, category: value })}
            buttons={categories.map(cat => ({ value: cat, label: cat }))}
            style={styles.categoryButtons}
          />
          <View style={styles.customCategorySection}>
            <TextInput
              label="Custom Category"
              value={noteForm.customCategory}
              onChangeText={(text) => setNoteForm({ ...noteForm, customCategory: text })}
              style={styles.customCategoryInput}
            />
            <Button mode="outlined" onPress={addCustomCategory}>Add</Button>
          </View>
        </View>
        
        <View style={styles.photoSection}>
          <Text style={styles.sectionTitle}>Photos</Text>
          <Button 
            mode="outlined" 
            icon="camera"
            style={styles.uploadButton}
            onPress={() => {
              // TODO: Implement photo picker
              Alert.alert('Photo Upload', 'Photo upload functionality will be implemented');
            }}
          >
            Upload Photo
          </Button>
          {taskForm.photos && taskForm.photos.length > 0 && (
            <View style={styles.photoList}>
              {taskForm.photos.map((photo, index) => (
                <View key={index} style={styles.photoItem}>
                  <Text style={styles.photoText}>Photo {index + 1}</Text>
                  <IconButton 
                    icon="delete" 
                    size={16} 
                    onPress={() => {
                      const newPhotos = taskForm.photos.filter((_, i) => i !== index);
                      setTaskForm({ ...taskForm, photos: newPhotos });
                    }}
                  />
                </View>
              ))}
            </View>
          )}
        </View>
        
        <View style={styles.reminderSection}>
          <View style={styles.reminderHeader}>
            <Text>Set Reminder</Text>
            <Switch
              value={noteForm.reminder.enabled}
              onValueChange={(value) => setNoteForm({
                ...noteForm,
                reminder: { ...noteForm.reminder, enabled: value }
              })}
            />
          </View>
          {noteForm.reminder.enabled && (
            <View>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => {
                  setPickerType('reminderDate');
                  setShowDatePicker(true);
                }}
              >
                <Text>Reminder Date: {formatDate(noteForm.reminder.date)}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => {
                  setPickerType('reminderTime');
                  setShowTimePicker(true);
                }}
              >
                <Text>Reminder Time: {formatTime(noteForm.reminder.time)}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
        
        <SegmentedButtons
          value={noteForm.recurring}
          onValueChange={(value) => setNoteForm({ ...noteForm, recurring: value as any })}
          buttons={[
            { value: 'none', label: 'No Repeat' },
            { value: 'daily', label: 'Daily' },
            { value: 'weekly', label: 'Weekly' },
            { value: 'monthly', label: 'Monthly' },
          ]}
          style={styles.recurringButtons}
        />
        
        <Title style={styles.sectionTitle}>Checklist</Title>
        <View style={styles.checklistInput}>
          <TextInput
            label="Add checklist item"
            value={newChecklistItem}
            onChangeText={setNewChecklistItem}
            style={styles.checklistTextInput}
          />
          <IconButton icon="plus" onPress={addChecklistItem} />
        </View>
        
        {noteForm.checklist.map((item, index) => (
          <View key={index} style={styles.checklistItem}>
            <Checkbox
              status={item.completed ? 'checked' : 'unchecked'}
              onPress={() => toggleChecklistItem(item.id)}
            />
            <Text style={[styles.checklistText, item.completed && styles.completedText]}>
              {item.text}
            </Text>
            <IconButton
              icon="delete"
              size={16}
              onPress={() => removeChecklistItem(item.id)}
            />
          </View>
        ))}
        
        </ScrollView>
        
        <View style={styles.modalActions}>
          <Button onPress={() => setActiveModal(null)}>Cancel</Button>
          <Button mode="contained" onPress={saveNote}>Save Note</Button>
        </View>
      </View>
    </Modal>
  );

  const renderLinkModal = () => (
    <Modal
      visible={activeModal === 'link'}
      onDismiss={() => setActiveModal(null)}
      contentContainerStyle={styles.modal}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Title>Add Link</Title>
        </View>
        <ScrollView style={styles.modalScrollView}>
        
        <TextInput
          label="Title"
          value={linkForm.title}
          onChangeText={(text) => setLinkForm({ ...linkForm, title: text })}
          style={styles.input}
        />
        
        <TextInput
          label="Description"
          value={linkForm.description}
          onChangeText={(text) => setLinkForm({ ...linkForm, description: text })}
          multiline
          style={styles.input}
        />
        
        <Title style={styles.sectionTitle}>URLs</Title>
        <View style={styles.urlInput}>
          <TextInput
            label="Add URL"
            value={linkForm.newUrl}
            onChangeText={(text) => setLinkForm({ ...linkForm, newUrl: text })}
            style={styles.urlTextInput}
          />
          <IconButton icon="plus" onPress={addUrl} />
        </View>
        
        {linkForm.urls.map((url, index) => (
          <View key={index} style={styles.urlItem}>
            <Text style={styles.urlText}>{url}</Text>
            <IconButton icon="delete" size={16} onPress={() => removeUrl(index)} />
          </View>
        ))}
        
        </ScrollView>
        
        <View style={styles.modalActions}>
          <Button onPress={() => setActiveModal(null)}>Cancel</Button>
          <Button mode="contained" onPress={saveLink}>Save Link</Button>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>


      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'tasks' && styles.activeTab]}
          onPress={() => setActiveTab('tasks')}
        >
          <Text style={[styles.tabText, activeTab === 'tasks' && styles.activeTabText]}>
            Tasks ({tasks.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'notes' && styles.activeTab]}
          onPress={() => setActiveTab('notes')}
        >
          <Text style={[styles.tabText, activeTab === 'notes' && styles.activeTabText]}>
            Notes ({notes.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'links' && styles.activeTab]}
          onPress={() => setActiveTab('links')}
        >
          <Text style={[styles.tabText, activeTab === 'links' && styles.activeTabText]}>
            Links ({links.length})
          </Text>
        </TouchableOpacity>
      </View>

              {/* Content */}
        <ScrollView style={styles.scrollView}>

        {/* Search and Filter */}
        {activeTab === 'tasks' && (
          <View style={styles.searchFilterContainer}>
            <TextInput
              placeholder="Search tasks..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={styles.searchInput}
            />
            <View style={styles.filterRow}>
              <Picker
                selectedValue={selectedCategory}
                onValueChange={setSelectedCategory}
                style={styles.filterPicker}
              >
                <Picker.Item label="All Categories" value="all" />
                {categories.map(category => (
                  <Picker.Item key={category} label={category} value={category} />
                ))}
              </Picker>
              <Picker
                selectedValue={selectedPriority}
                onValueChange={setSelectedPriority}
                style={styles.filterPicker}
              >
                <Picker.Item label="All Priorities" value="all" />
                <Picker.Item label="High" value="high" />
                <Picker.Item label="Medium" value="medium" />
                <Picker.Item label="Low" value="low" />
              </Picker>
            </View>
            
            {/* Bulk Actions */}
            {isSelectionMode && (
              <View style={styles.bulkActions}>
                <Button onPress={selectAllTasks}>
                  {selectedTasks.size === filteredTasks.length ? 'Deselect All' : 'Select All'}
                </Button>
                <Button onPress={bulkCompleteTasks} disabled={selectedTasks.size === 0}>
                  Complete ({selectedTasks.size})
                </Button>
                <Button onPress={bulkSnoozeTasks} disabled={selectedTasks.size === 0}>
                  Snooze ({selectedTasks.size})
                </Button>
                <Button onPress={bulkDeleteTasks} disabled={selectedTasks.size === 0} mode="outlined">
                  Delete ({selectedTasks.size})
                </Button>
              </View>
            )}
          </View>
        )}

        {/* Existing Items List */}
        <View style={styles.listContainer}>
          {activeTab === 'tasks' && (
            <View>
              <View style={styles.listHeader}>
                <Title style={styles.listTitle}>Your Tasks ({filteredTasks.length})</Title>
                <Button 
                  onPress={() => setIsSelectionMode(!isSelectionMode)}
                  mode={isSelectionMode ? "contained" : "outlined"}
                >
                  {isSelectionMode ? 'Cancel' : 'Select'}
                </Button>
              </View>
                              {filteredTasks.length === 0 ? (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>
                      {tasks.length === 0 ? 'No tasks yet. Create your first task!' : 'No tasks match your filters'}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.taskList}>
                    {filteredTasks.map((task, index) => (
                      <TouchableOpacity
                        key={task.id || index}
                        style={[
                          styles.taskListItem,
                          selectedTasks.has(task.id) && styles.selectedTaskItem
                        ]}
                        onPress={() => viewItem(task, 'task')}
                        onLongPress={() => handleLongPress(task, 'task')}
                      >
                        {isSelectionMode && (
                          <TouchableOpacity
                            style={styles.selectionCheckbox}
                            onPress={() => toggleTaskSelection(task.id)}
                          >
                            <IconButton
                              icon={selectedTasks.has(task.id) ? "checkbox-marked" : "checkbox-blank-outline"}
                              size={20}
                              iconColor={selectedTasks.has(task.id) ? '#2196F3' : '#666'}
                            />
                          </TouchableOpacity>
                        )}
                        
                        <View style={styles.taskContent}>
                          <View style={styles.taskHeader}>
                            <View style={styles.taskTitleContainer}>
                              <Text style={styles.taskTitle} numberOfLines={1}>
                                {task.title}
                              </Text>
                              <View style={[
                                styles.priorityBadge,
                                task.priority === 'high' && styles.highPriorityBadge,
                                task.priority === 'medium' && styles.mediumPriorityBadge,
                                task.priority === 'low' && styles.lowPriorityBadge,
                              ]}>
                                <Text style={styles.priorityText}>
                                  {task.priority}
                                </Text>
                              </View>
                            </View>
                          </View>
                          
                          {task.description && (
                            <Text style={styles.taskDescription} numberOfLines={2}>
                              {task.description}
                            </Text>
                          )}
                          
                          <View style={styles.taskDetails}>
                            <View style={styles.taskDetailRow}>
                              <IconButton icon="calendar" size={16} iconColor="#666" />
                              <Text style={styles.taskDetailText}>
                                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
                              </Text>
                            </View>
                            
                            {task.reminder?.enabled && (
                              <View style={styles.taskDetailRow}>
                                <IconButton icon="bell" size={16} iconColor="#ff9800" />
                                <Text style={styles.reminderText}>
                                  {new Date(task.reminder.date).toLocaleDateString()} at {formatTime(new Date(task.reminder.time))}
                                </Text>
                              </View>
                            )}
                            
                            <View style={styles.taskDetailRow}>
                              <IconButton icon="tag" size={16} iconColor="#666" />
                              <Text style={styles.taskDetailText}>
                                {task.room || 'No category'}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
            </View>
          )}

          {activeTab === 'notes' && (
            <View>
              <Title style={styles.listTitle}>Your Notes</Title>
              {notes.length === 0 ? (
                <Text style={styles.emptyText}>No notes yet. Create your first note!</Text>
              ) : (
                notes.map((note, index) => (
                  <Card key={note.id || index} style={styles.itemCard}>
                    <Card.Content>
                      <View style={styles.itemHeader}>
                        <Title style={styles.itemTitle}>{note.title}</Title>
                        <View style={styles.actionButtons}>
                          <IconButton
                            icon="eye"
                            size={20}
                            onPress={() => viewItem(note, 'note')}
                          />
                          <IconButton
                            icon="pencil"
                            size={20}
                            onPress={() => editItem(note, 'note')}
                          />
                          <IconButton
                            icon="delete"
                            size={20}
                            onPress={() => deleteItem(note, 'note')}
                          />
                        </View>
                      </View>
                      {note.comment && (
                        <Paragraph style={styles.itemDescription}>{note.comment}</Paragraph>
                      )}
                      <View style={styles.itemMeta}>
                        <Text style={styles.itemDate}>
                          Created: {note.createdAt ? new Date(note.createdAt).toLocaleDateString() : 'Unknown'}
                        </Text>
                        <Text style={styles.itemCategory}>{note.category || 'No category'}</Text>
                      </View>
                      {note.urls && note.urls.length > 0 && (
                        <View style={styles.urlsContainer}>
                          <Text style={styles.urlsTitle}>URLs:</Text>
                          {note.urls.map((url: string, urlIndex: number) => (
                            <Text key={urlIndex} style={styles.urlText}>{url}</Text>
                          ))}
                        </View>
                      )}
                    </Card.Content>
                  </Card>
                ))
              )}
            </View>
          )}

          {activeTab === 'links' && (
            <View>
              <Title style={styles.listTitle}>Your Links</Title>
              {links.length === 0 ? (
                <Text style={styles.emptyText}>No links yet. Create your first link!</Text>
              ) : (
                links.map((link, index) => (
                  <Card key={link.id || index} style={styles.itemCard}>
                    <Card.Content>
                      <View style={styles.itemHeader}>
                        <Title style={styles.itemTitle}>{link.title}</Title>
                        <View style={styles.actionButtons}>
                          <IconButton
                            icon="eye"
                            size={20}
                            onPress={() => viewItem(link, 'link')}
                          />
                          <IconButton
                            icon="pencil"
                            size={20}
                            onPress={() => editItem(link, 'link')}
                          />
                          <IconButton
                            icon="delete"
                            size={20}
                            onPress={() => deleteItem(link, 'link')}
                          />
                        </View>
                      </View>
                      {link.description && (
                        <Paragraph style={styles.itemDescription}>{link.description}</Paragraph>
                      )}
                      <View style={styles.itemMeta}>
                        <Text style={styles.itemDate}>
                          Created: {link.createdAt ? new Date(link.createdAt).toLocaleDateString() : 'Unknown'}
                        </Text>
                      </View>
                      {link.urls && link.urls.length > 0 && (
                        <View style={styles.urlsContainer}>
                          <Text style={styles.urlsTitle}>URLs:</Text>
                          {link.urls.map((url: string, urlIndex: number) => (
                            <Text key={urlIndex} style={styles.urlText}>{url}</Text>
                          ))}
                        </View>
                      )}
                    </Card.Content>
                  </Card>
                ))
              )}
            </View>
          )}
        </View>
      </ScrollView>

      <Portal>
        {renderTaskModal()}
        {renderNoteModal()}
        {renderLinkModal()}
      </Portal>

      {/* Add Menu Bottom Sheet */}
      <Portal>
        <Modal
          visible={showAddMenu}
          onDismiss={() => setShowAddMenu(false)}
          contentContainerStyle={styles.addMenuContainer}
        >
          <TouchableOpacity 
            style={styles.bottomSheetBackdrop}
            activeOpacity={1}
            onPress={() => setShowAddMenu(false)}
          >
            <TouchableOpacity 
              style={styles.addMenu}
              activeOpacity={1}
              onPress={(e) => e.stopPropagation()}
            >
              <TouchableOpacity 
                style={styles.addMenuHandle}
                onPress={() => setShowAddMenu(false)}
              />
              <Title style={styles.addMenuTitle}>Add New Item</Title>
            
            <TouchableOpacity style={styles.addMenuItem} onPress={() => {
              setShowAddMenu(false);
              setEditingItem(null);
              setIsEditMode(false);
              setTaskForm({
                title: '',
                description: '',
                priority: 'medium',
                category: 'Personal',
                customCategory: '',
                dueDate: new Date(),
                reminder: {
                  enabled: false,
                  date: new Date(),
                  time: new Date(),
                },
                recurring: 'none',
                checklist: [],
                newChecklistItem: '',
                photos: [],
              });
              setNewChecklistItem('');
              setActiveModal('task');
            }}>
              <IconButton
                icon="checkbox-marked-outline"
                size={32}
                iconColor="#2196F3"
              />
              <Text style={styles.addMenuItemText}>Add Task</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.addMenuItem} onPress={() => {
              setShowAddMenu(false);
              setEditingItem(null);
              setIsEditMode(false);
              setNoteForm({
                title: '',
                comment: '',
                urls: [],
                tags: [],
                category: 'Personal',
                customCategory: '',
                photos: [],
                reminder: {
                  enabled: false,
                  date: new Date(),
                  time: new Date(),
                },
                recurring: 'none',
                checklist: [],
                newUrl: '',
                newTag: '',
              });
              setActiveModal('note');
            }}>
              <IconButton
                icon="note-text"
                size={32}
                iconColor="#4CAF50"
              />
              <Text style={styles.addMenuItemText}>Add Note</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.addMenuItem} onPress={() => {
              setShowAddMenu(false);
              setEditingItem(null);
              setIsEditMode(false);
              setLinkForm({
                title: '',
                description: '',
                urls: [],
                newUrl: '',
              });
              setActiveModal('link');
            }}>
              <IconButton
                icon="link"
                size={32}
                iconColor="#FF9800"
              />
              <Text style={styles.addMenuItemText}>Add Link</Text>
            </TouchableOpacity>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      </Portal>

      {/* Action Bottom Sheet */}
      <Portal>
        <Modal
          visible={showActionDrawer}
          onDismiss={() => setShowActionDrawer(false)}
          contentContainerStyle={styles.bottomSheetContainer}
        >
          <TouchableOpacity 
            style={styles.bottomSheetBackdrop}
            activeOpacity={1}
            onPress={() => setShowActionDrawer(false)}
          >
            <TouchableOpacity 
              style={styles.bottomSheet}
              activeOpacity={1}
              onPress={(e) => e.stopPropagation()}
            >
              <TouchableOpacity 
                style={styles.bottomSheetHandle}
                onPress={() => setShowActionDrawer(false)}
              />
              <Title style={styles.bottomSheetTitle}>Task Actions</Title>
            
            <Button
              mode="contained"
              icon="pencil"
              onPress={() => {
                setShowActionDrawer(false);
                editItem(selectedItem, 'task');
              }}
              style={styles.bottomSheetButton}
              contentStyle={styles.bottomSheetButtonContent}
            >
              Edit Task
            </Button>
            
            <Button
              mode="contained"
              icon="clock-outline"
              onPress={() => {
                setShowActionDrawer(false);
                Alert.alert(
                  'Snooze Task',
                  'Select snooze duration:',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { text: '5 minutes', onPress: () => snoozeTask(selectedItem, 5) },
                    { text: '15 minutes', onPress: () => snoozeTask(selectedItem, 15) },
                    { text: '1 hour', onPress: () => snoozeTask(selectedItem, 60) },
                  ]
                );
              }}
              style={styles.bottomSheetButton}
              contentStyle={styles.bottomSheetButtonContent}
            >
              Snooze Task
            </Button>
            
            <Button
              mode="contained"
              icon="check"
              onPress={() => {
                setShowActionDrawer(false);
                completeTask(selectedItem);
              }}
              style={styles.bottomSheetButton}
              contentStyle={styles.bottomSheetButtonContent}
            >
              Mark Complete
            </Button>
            
                          <Button
                mode="outlined"
                icon="delete"
                onPress={() => {
                  setShowActionDrawer(false);
                  deleteItem(selectedItem, 'task');
                }}
                style={styles.bottomSheetButton}
                contentStyle={styles.bottomSheetButtonContent}
              >
                Delete Task
              </Button>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      </Portal>

      {/* Date Picker */}
      {showDatePicker && (
        <DateTimePicker
          value={
            pickerType === 'dueDate' ? taskForm.dueDate :
            pickerType === 'reminderDate' ? 
              (activeModal === 'task' ? taskForm.reminder.date : noteForm.reminder.date) :
            new Date()
          }
          mode="date"
          display="default"
          minimumDate={new Date()} // Prevent selecting past dates
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
              if (pickerType === 'dueDate') {
                setTaskForm({ ...taskForm, dueDate: selectedDate });
              } else if (pickerType === 'reminderDate') {
                if (activeModal === 'task') {
                  setTaskForm({
                    ...taskForm,
                    reminder: { ...taskForm.reminder, date: selectedDate }
                  });
                } else if (activeModal === 'note') {
                  setNoteForm({
                    ...noteForm,
                    reminder: { ...noteForm.reminder, date: selectedDate }
                  });
                }
              }
            }
          }}
        />
      )}

      {/* Time Picker */}
      {showTimePicker && (
        <DateTimePicker
          value={
            activeModal === 'task' ? taskForm.reminder.time : noteForm.reminder.time
          }
          mode="time"
          display="default"
          onChange={(event, selectedDate) => {
            setShowTimePicker(false);
            if (selectedDate) {
              if (activeModal === 'task') {
                setTaskForm({
                  ...taskForm,
                  reminder: { ...taskForm.reminder, time: selectedDate }
                });
              } else if (activeModal === 'note') {
                setNoteForm({
                  ...noteForm,
                  reminder: { ...noteForm.reminder, time: selectedDate }
                });
              }
            }
          }}
        />
      )}


    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#2196F3',
  },
  tabText: {
    fontSize: 14,
    color: '#666',
  },
  activeTabText: {
    color: '#2196F3',
    fontWeight: 'bold',
  },
  menuContainer: {
    padding: 16,
  },
  menuCard: {
    marginBottom: 16,
  },
  listContainer: {
    padding: 16,
  },
  listTitle: {
    marginBottom: 16,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    marginTop: 20,
  },
  itemCard: {
    marginBottom: 12,
  },
           itemHeader: {
           flexDirection: 'row',
           justifyContent: 'space-between',
           alignItems: 'center',
           marginBottom: 8,
         },
         itemActions: {
           flexDirection: 'row',
           alignItems: 'center',
         },
         actionButtons: {
           flexDirection: 'row',
           marginLeft: 8,
         },
  itemTitle: {
    flex: 1,
    fontSize: 16,
  },
  itemDescription: {
    marginBottom: 8,
    color: '#666',
  },
  itemMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemDate: {
    fontSize: 12,
    color: '#999',
  },
  itemCategory: {
    fontSize: 12,
    color: '#999',
  },
  priorityChip: {
    marginLeft: 8,
  },
  highPriority: {
    backgroundColor: '#ffebee',
    borderColor: '#f44336',
  },
  mediumPriority: {
    backgroundColor: '#fff3e0',
    borderColor: '#ff9800',
  },
  lowPriority: {
    backgroundColor: '#e8f5e8',
    borderColor: '#4caf50',
  },
  urlsContainer: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
  },
  urlsTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  urlText: {
    fontSize: 12,
    color: '#2196F3',
    marginBottom: 2,
  },
  modal: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 8,
    maxHeight: '80%',
    minHeight: 400,
  },
  input: {
    marginBottom: 16,
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  categorySection: {
    marginBottom: 16,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryPicker: {
    flex: 1,
    height: 50,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  checklistSection: {
    marginBottom: 16,
  },
  checklistHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  photoSection: {
    marginBottom: 16,
  },
  photoList: {
    marginTop: 8,
  },
  photoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    marginBottom: 4,
  },
  photoText: {
    fontSize: 14,
    color: '#333',
  },
  categoryButtons: {
    marginBottom: 8,
  },
  customCategorySection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customCategoryInput: {
    flex: 1,
  },
  dateButton: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    marginBottom: 16,
  },
  reminderSection: {
    marginBottom: 16,
  },
  reminderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recurringButtons: {
    marginBottom: 16,
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 8,
  },
  searchFilterContainer: {
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    backgroundColor: '#f9f9f9',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterPicker: {
    flex: 1,
    height: 40,
  },
  bulkActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  selectedCard: {
    backgroundColor: '#e3f2fd',
    borderColor: '#2196F3',
    borderWidth: 2,
  },
  checkbox: {
    marginRight: 8,
  },
  itemContent: {
    flex: 1,
  },
  reminderTime: {
    fontSize: 12,
    color: '#ff9800',
    fontStyle: 'italic',
  },
  checklistInput: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  checklistTextInput: {
    flex: 1,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  checklistText: {
    flex: 1,
    marginLeft: 8,
  },
  completedText: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  urlInput: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  urlTextInput: {
    flex: 1,
  },
  urlItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  urlText: {
    flex: 1,
    marginLeft: 8,
  },
  tagInput: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  tagTextInput: {
    flex: 1,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  uploadButton: {
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },


  listItemCategory: {
    fontSize: 12,
    color: '#999',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  taskList: {
    paddingHorizontal: 16,
  },
  taskListItem: {
    backgroundColor: 'white',
    marginVertical: 6,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  selectedTaskItem: {
    backgroundColor: '#e3f2fd',
    borderColor: '#2196F3',
    borderWidth: 2,
  },
  selectionCheckbox: {
    marginRight: 12,
    marginTop: 2,
  },
  taskContent: {
    flex: 1,
  },
  taskHeader: {
    marginBottom: 8,
  },
  taskTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
  },
  highPriorityBadge: {
    backgroundColor: '#ffebee',
    borderColor: '#f44336',
  },
  mediumPriorityBadge: {
    backgroundColor: '#fff3e0',
    borderColor: '#ff9800',
  },
  lowPriorityBadge: {
    backgroundColor: '#e8f5e8',
    borderColor: '#4caf50',
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  taskDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  taskDetails: {
    gap: 6,
  },
  taskDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskDetailText: {
    fontSize: 13,
    color: '#666',
    marginLeft: 4,
  },
  reminderText: {
    fontSize: 13,
    color: '#ff9800',
    marginLeft: 4,
    fontWeight: '500',
  },
  bottomSheetContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  bottomSheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
    elevation: 8,
  },
  bottomSheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#ddd',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  bottomSheetTitle: {
    textAlign: 'center',
    marginBottom: 20,
  },
  bottomSheetButton: {
    marginBottom: 12,
  },
  bottomSheetButtonContent: {
    paddingVertical: 8,
  },
  mainHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  addMenuContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  addMenu: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
    elevation: 8,
  },
  addMenuHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#ddd',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  addMenuTitle: {
    textAlign: 'center',
    marginBottom: 20,
  },
  addMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  addMenuItemText: {
    marginLeft: 16,
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  modalContainer: {
    backgroundColor: 'white',
    margin: 0,
    padding: 0,
    borderRadius: 8,
    height: '100%',
  },
  modalHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: 'white',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  modalScrollView: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  iconButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: 'white',
    marginBottom: 16,
  },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: 'white',
    borderRadius: 12,
    width: '30%',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  iconButtonText: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
  },
});
