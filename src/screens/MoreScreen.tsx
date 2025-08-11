import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Alert,
  TouchableOpacity,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  FAB,
  Portal,
  Modal,
  TextInput,
  Chip,
  List,
  Switch,
  Divider,
  Searchbar,
  SegmentedButtons,
  IconButton,
  Menu,
  Badge,
  Checkbox,
  Text,
} from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { StorageService } from '../services/StorageService';
import { Task, Note, Reminder } from '../types';

interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

interface EnhancedTask extends Task {
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  category: string;
  checklist?: ChecklistItem[];
  recurring: 'none' | 'daily' | 'weekly' | 'monthly';
}

interface EnhancedNote extends Note {
  tags: string[];
  category: string;
  images?: string[];
}

export default function MoreScreen() {
  const [tasks, setTasks] = useState<EnhancedTask[]>([]);
  const [notes, setNotes] = useState<EnhancedNote[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('tasks');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [showCompleted, setShowCompleted] = useState(false);

  // Modal states
  const [taskModalVisible, setTaskModalVisible] = useState(false);
  const [noteModalVisible, setNoteModalVisible] = useState(false);
  const [reminderModalVisible, setReminderModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  // Date/Time picker states
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [pickerType, setPickerType] = useState<'task' | 'reminder'>('task');

  // Form states
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'medium' as const,
    dueDate: new Date(),
    category: 'Personal',
    checklist: [] as ChecklistItem[],
  });

  const [noteForm, setNoteForm] = useState({
    title: '',
    content: '',
    tags: [] as string[],
    category: 'Personal',
  });

  const [reminderForm, setReminderForm] = useState({
    title: '',
    message: '',
    date: new Date(),
    time: new Date(),
    recurring: 'none' as const,
  });

  const [newChecklistItem, setNewChecklistItem] = useState('');

  const categories = ['Personal', 'Work', 'Health', 'Shopping', 'Home', 'Other'];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const storageService = new StorageService();
      const storedTasks = await storageService.getData('tasks') || [];
      const storedNotes = await storageService.getData('notes') || [];
      const storedReminders = await storageService.getData('reminders') || [];
      
      setTasks(storedTasks);
      setNotes(storedNotes);
      setReminders(storedReminders);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const saveData = async (key: string, data: any) => {
    try {
      const storageService = new StorageService();
      await storageService.saveData(key, data);
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const formatTime = (date: Date) => {
    return date.toTimeString().slice(0, 5);
  };

  const addChecklistItem = () => {
    if (!newChecklistItem.trim()) return;
    
    const newItem: ChecklistItem = {
      id: Date.now().toString(),
      text: newChecklistItem.trim(),
      completed: false,
    };
    
    setTaskForm({
      ...taskForm,
      checklist: [...taskForm.checklist, newItem],
    });
    setNewChecklistItem('');
  };

  const toggleChecklistItem = (itemId: string) => {
    const updatedChecklist = taskForm.checklist.map(item =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );
    setTaskForm({ ...taskForm, checklist: updatedChecklist });
  };

  const removeChecklistItem = (itemId: string) => {
    const updatedChecklist = taskForm.checklist.filter(item => item.id !== itemId);
    setTaskForm({ ...taskForm, checklist: updatedChecklist });
  };

  const addTask = () => {
    if (!taskForm.title.trim()) return;

    const newTask: EnhancedTask = {
      id: Date.now().toString(),
      name: taskForm.title,
      description: taskForm.description,
      status: 'pending',
      priority: taskForm.priority,
      dueDate: formatDate(taskForm.dueDate),
      category: taskForm.category,
      checklist: taskForm.checklist,
      recurring: 'none',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updatedTasks = [...tasks, newTask];
    setTasks(updatedTasks);
    saveData('tasks', updatedTasks);
    
    // Reset form
    setTaskForm({
      title: '',
      description: '',
      priority: 'medium',
      dueDate: new Date(),
      category: 'Personal',
      checklist: [],
    });
    setTaskModalVisible(false);
  };

  const addNote = () => {
    if (!noteForm.title.trim()) return;

    const newNote: EnhancedNote = {
      id: Date.now().toString(),
      title: noteForm.title,
      content: noteForm.content,
      tags: noteForm.tags,
      category: noteForm.category,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updatedNotes = [...notes, newNote];
    setNotes(updatedNotes);
    saveData('notes', updatedNotes);
    
    // Reset form
    setNoteForm({
      title: '',
      content: '',
      tags: [],
      category: 'Personal',
    });
    setNoteModalVisible(false);
  };

  const addReminder = () => {
    if (!reminderForm.title.trim()) return;

    const newReminder: Reminder = {
      id: Date.now().toString(),
      title: reminderForm.title,
      message: reminderForm.message,
      date: formatDate(reminderForm.date),
      time: formatTime(reminderForm.time),
      recurring: reminderForm.recurring,
      active: true,
      createdAt: new Date().toISOString(),
    };

    const updatedReminders = [...reminders, newReminder];
    setReminders(updatedReminders);
    saveData('reminders', updatedReminders);
    
    // Reset form
    setReminderForm({
      title: '',
      message: '',
      date: new Date(),
      time: new Date(),
      recurring: 'none',
    });
    setReminderModalVisible(false);
  };

  const toggleTask = (taskId: string) => {
    const updatedTasks = tasks.map(task =>
      task.id === taskId
        ? { ...task, status: task.status === 'completed' ? 'pending' : 'completed' }
        : task
    );
    setTasks(updatedTasks);
    saveData('tasks', updatedTasks);
  };

  const deleteItem = (type: string, id: string) => {
    Alert.alert(
      'Delete Item',
      'Are you sure you want to delete this item?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            if (type === 'task') {
              const updatedTasks = tasks.filter(task => task.id !== id);
              setTasks(updatedTasks);
              saveData('tasks', updatedTasks);
            } else if (type === 'note') {
              const updatedNotes = notes.filter(note => note.id !== id);
              setNotes(updatedNotes);
              saveData('notes', updatedNotes);
            } else if (type === 'reminder') {
              const updatedReminders = reminders.filter(reminder => reminder.id !== id);
              setReminders(updatedReminders);
              saveData('reminders', updatedReminders);
            }
          },
        },
      ]
    );
  };

  const editItem = (item: any, type: string) => {
    setEditingItem({ ...item, type });
    setEditModalVisible(true);
    
    if (type === 'task') {
      setTaskForm({
        title: item.name,
        description: item.description || '',
        priority: item.priority,
        dueDate: item.dueDate ? new Date(item.dueDate) : new Date(),
        category: item.category,
        checklist: item.checklist || [],
      });
    } else if (type === 'note') {
      setNoteForm({
        title: item.title,
        content: item.content,
        tags: item.tags || [],
        category: item.category,
      });
    } else if (type === 'reminder') {
      const [hours, minutes] = (item.time || '00:00').split(':');
      const reminderTime = new Date();
      reminderTime.setHours(parseInt(hours), parseInt(minutes));
      
      setReminderForm({
        title: item.title,
        message: item.message,
        date: item.date ? new Date(item.date) : new Date(),
        time: reminderTime,
        recurring: item.recurring,
      });
    }
  };

  const updateItem = () => {
    if (!editingItem) return;

    if (editingItem.type === 'task') {
      const updatedTasks = tasks.map(task =>
        task.id === editingItem.id
          ? {
              ...task,
              name: taskForm.title,
              description: taskForm.description,
              priority: taskForm.priority,
              dueDate: formatDate(taskForm.dueDate),
              category: taskForm.category,
              checklist: taskForm.checklist,
              updatedAt: new Date().toISOString(),
            }
          : task
      );
      setTasks(updatedTasks);
      saveData('tasks', updatedTasks);
    } else if (editingItem.type === 'note') {
      const updatedNotes = notes.map(note =>
        note.id === editingItem.id
          ? {
              ...note,
              title: noteForm.title,
              content: noteForm.content,
              tags: noteForm.tags,
              category: noteForm.category,
              updatedAt: new Date().toISOString(),
            }
          : note
      );
      setNotes(updatedNotes);
      saveData('notes', updatedNotes);
    } else if (editingItem.type === 'reminder') {
      const updatedReminders = reminders.map(reminder =>
        reminder.id === editingItem.id
          ? {
              ...reminder,
              title: reminderForm.title,
              message: reminderForm.message,
              date: formatDate(reminderForm.date),
              time: formatTime(reminderForm.time),
              recurring: reminderForm.recurring,
            }
          : reminder
      );
      setReminders(updatedReminders);
      saveData('reminders', updatedReminders);
    }

    setEditModalVisible(false);
    setEditingItem(null);
  };

  const getFilteredItems = () => {
    let items: any[] = [];
    
    if (activeTab === 'tasks') {
      items = tasks.filter(task => {
        const matchesSearch = task.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesCategory = filterCategory === 'all' || task.category === filterCategory;
        const matchesCompletion = showCompleted || task.status !== 'completed';
        return matchesSearch && matchesCategory && matchesCompletion;
      });
    } else if (activeTab === 'notes') {
      items = notes.filter(note => {
        const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            note.content.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = filterCategory === 'all' || note.category === filterCategory;
        return matchesSearch && matchesCategory;
      });
    } else if (activeTab === 'reminders') {
      items = reminders.filter(reminder => {
        const matchesSearch = reminder.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            reminder.message.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesSearch;
      });
    }
    
    return items;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#f44336';
      case 'medium': return '#ff9800';
      case 'low': return '#4caf50';
      default: return '#757575';
    }
  };

  const renderTaskCard = (task: EnhancedTask) => (
    <Card key={task.id} style={styles.card}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleContainer}>
            <Title style={[styles.cardTitle, task.status === 'completed' && styles.completedText]}>
              {task.name}
            </Title>
            <Chip
              mode="outlined"
              textStyle={{ color: getPriorityColor(task.priority) }}
              style={{ borderColor: getPriorityColor(task.priority) }}
            >
              {task.priority}
            </Chip>
          </View>
          <View style={styles.cardActions}>
            <IconButton
              icon={task.status === 'completed' ? 'check-circle' : 'circle-outline'}
              onPress={() => toggleTask(task.id)}
            />
            <IconButton icon="pencil" onPress={() => editItem(task, 'task')} />
            <IconButton icon="delete" onPress={() => deleteItem('task', task.id)} />
          </View>
        </View>
        
        {task.description && (
          <Paragraph style={styles.cardDescription}>{task.description}</Paragraph>
        )}
        
        <View style={styles.cardMeta}>
          {task.category && (
            <Chip mode="outlined" style={styles.categoryChip}>
              {task.category}
            </Chip>
          )}
          {task.dueDate && (
            <Chip mode="outlined" icon="calendar">
              {task.dueDate}
            </Chip>
          )}
        </View>
        
        {task.checklist && task.checklist.length > 0 && (
          <View style={styles.checklist}>
            {task.checklist.map((item, index) => (
              <View key={index} style={styles.checklistItem}>
                <Checkbox
                  status={item.completed ? 'checked' : 'unchecked'}
                  onPress={() => {}}
                  disabled
                />
                <Text style={[styles.checklistText, item.completed && styles.completedText]}>
                  {item.text}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Card.Content>
    </Card>
  );

  const renderNoteCard = (note: EnhancedNote) => (
    <Card key={note.id} style={styles.card}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <Title style={styles.cardTitle}>{note.title}</Title>
          <View style={styles.cardActions}>
            <IconButton icon="pencil" onPress={() => editItem(note, 'note')} />
            <IconButton icon="delete" onPress={() => deleteItem('note', note.id)} />
          </View>
        </View>
        
        <Paragraph style={styles.cardDescription} numberOfLines={3}>
          {note.content}
        </Paragraph>
        
        <View style={styles.cardMeta}>
          {note.category && (
            <Chip mode="outlined" style={styles.categoryChip}>
              {note.category}
            </Chip>
          )}
          {note.tags && note.tags.length > 0 && (
            <View style={styles.tagsContainer}>
              {note.tags.slice(0, 3).map((tag, index) => (
                <Chip key={index} mode="outlined" style={styles.tagChip}>
                  {tag}
                </Chip>
              ))}
              {note.tags.length > 3 && (
                <Chip mode="outlined">+{note.tags.length - 3}</Chip>
              )}
            </View>
          )}
        </View>
      </Card.Content>
    </Card>
  );

  const renderReminderCard = (reminder: Reminder) => (
    <Card key={reminder.id} style={styles.card}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <Title style={styles.cardTitle}>{reminder.title}</Title>
          <View style={styles.cardActions}>
            <Switch
              value={reminder.active}
              onValueChange={() => {}}
            />
            <IconButton icon="pencil" onPress={() => editItem(reminder, 'reminder')} />
            <IconButton icon="delete" onPress={() => deleteItem('reminder', reminder.id)} />
          </View>
        </View>
        
        {reminder.message && (
          <Paragraph style={styles.cardDescription}>{reminder.message}</Paragraph>
        )}
        
        <View style={styles.cardMeta}>
          <Chip mode="outlined" icon="calendar">
            {reminder.date} {reminder.time}
          </Chip>
          {reminder.recurring !== 'none' && (
            <Chip mode="outlined" icon="repeat">
              {reminder.recurring}
            </Chip>
          )}
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header with stats */}
        <Card style={styles.statsCard}>
          <Card.Content>
            <Title>Productivity Overview</Title>
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Title>{tasks.filter(t => t.status === 'completed').length}</Title>
                <Paragraph>Completed Tasks</Paragraph>
              </View>
              <View style={styles.statItem}>
                <Title>{tasks.filter(t => t.status === 'pending').length}</Title>
                <Paragraph>Pending Tasks</Paragraph>
              </View>
              <View style={styles.statItem}>
                <Title>{notes.length}</Title>
                <Paragraph>Notes</Paragraph>
              </View>
              <View style={styles.statItem}>
                <Title>{reminders.filter(r => r.active).length}</Title>
                <Paragraph>Active Reminders</Paragraph>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Search and Filters */}
        <Card style={styles.filtersCard}>
          <Card.Content>
            <Searchbar
              placeholder="Search..."
              onChangeText={setSearchQuery}
              value={searchQuery}
              style={styles.searchbar}
            />
            
            <SegmentedButtons
              value={activeTab}
              onValueChange={setActiveTab}
              buttons={[
                { value: 'tasks', label: 'Tasks' },
                { value: 'notes', label: 'Notes' },
                { value: 'reminders', label: 'Reminders' },
              ]}
              style={styles.tabButtons}
            />
            
            <View style={styles.filterRow}>
              <SegmentedButtons
                value={filterCategory}
                onValueChange={setFilterCategory}
                buttons={[
                  { value: 'all', label: 'All' },
                  { value: 'Personal', label: 'Personal' },
                  { value: 'Work', label: 'Work' },
                ]}
                style={styles.categoryButtons}
              />
              
              {activeTab === 'tasks' && (
                <View style={styles.showCompletedRow}>
                  <Paragraph>Show completed</Paragraph>
                  <Switch value={showCompleted} onValueChange={setShowCompleted} />
                </View>
              )}
            </View>
          </Card.Content>
        </Card>

        {/* Content */}
        <View style={styles.content}>
          {getFilteredItems().map(item => {
            if (activeTab === 'tasks') {
              return renderTaskCard(item);
            } else if (activeTab === 'notes') {
              return renderNoteCard(item);
            } else if (activeTab === 'reminders') {
              return renderReminderCard(item);
            }
            return null;
          })}
          
          {getFilteredItems().length === 0 && (
            <Card style={styles.emptyCard}>
              <Card.Content>
                <Title style={styles.emptyTitle}>No {activeTab} found</Title>
                <Paragraph>Create your first {activeTab.slice(0, -1)} to get started!</Paragraph>
              </Card.Content>
            </Card>
          )}
        </View>
      </ScrollView>

      {/* FAB */}
      <Portal>
        <FAB
          icon="plus"
          style={styles.fab}
          onPress={() => {
            if (activeTab === 'tasks') setTaskModalVisible(true);
            else if (activeTab === 'notes') setNoteModalVisible(true);
            else if (activeTab === 'reminders') setReminderModalVisible(true);
          }}
        />
      </Portal>

      {/* Add Task Modal */}
      <Portal>
        <Modal
          visible={taskModalVisible}
          onDismiss={() => setTaskModalVisible(false)}
          contentContainerStyle={styles.modal}
        >
          <ScrollView>
            <Title>Add New Task</Title>
            <TextInput
              label="Title"
              value={taskForm.title}
              onChangeText={(text) => setTaskForm({ ...taskForm, title: text })}
              style={styles.input}
            />
            <TextInput
              label="Description"
              value={taskForm.description}
              onChangeText={(text) => setTaskForm({ ...taskForm, description: text })}
              multiline
              style={styles.input}
            />
            <SegmentedButtons
              value={taskForm.priority}
              onValueChange={(value) => setTaskForm({ ...taskForm, priority: value as any })}
              buttons={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
              ]}
              style={styles.priorityButtons}
            />
            
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => {
                setPickerType('task');
                setShowDatePicker(true);
              }}
            >
              <Text>Due Date: {formatDate(taskForm.dueDate)}</Text>
            </TouchableOpacity>
            
            <SegmentedButtons
              value={taskForm.category}
              onValueChange={(value) => setTaskForm({ ...taskForm, category: value })}
              buttons={categories.map(cat => ({ value: cat, label: cat }))}
              style={styles.categoryButtons}
            />
            
            {/* Checklist Section */}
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
            
            <View style={styles.modalActions}>
              <Button onPress={() => setTaskModalVisible(false)}>Cancel</Button>
              <Button mode="contained" onPress={addTask}>Add Task</Button>
            </View>
          </ScrollView>
        </Modal>
      </Portal>

      {/* Add Note Modal */}
      <Portal>
        <Modal
          visible={noteModalVisible}
          onDismiss={() => setNoteModalVisible(false)}
          contentContainerStyle={styles.modal}
        >
          <Title>Add New Note</Title>
          <TextInput
            label="Title"
            value={noteForm.title}
            onChangeText={(text) => setNoteForm({ ...noteForm, title: text })}
            style={styles.input}
          />
          <TextInput
            label="Content"
            value={noteForm.content}
            onChangeText={(text) => setNoteForm({ ...noteForm, content: text })}
            multiline
            numberOfLines={4}
            style={styles.input}
          />
          <TextInput
            label="Tags (comma separated)"
            value={noteForm.tags.join(', ')}
            onChangeText={(text) => setNoteForm({ ...noteForm, tags: text.split(',').map(t => t.trim()).filter(t => t) })}
            style={styles.input}
          />
          <SegmentedButtons
            value={noteForm.category}
            onValueChange={(value) => setNoteForm({ ...noteForm, category: value })}
            buttons={categories.map(cat => ({ value: cat, label: cat }))}
            style={styles.categoryButtons}
          />
          <View style={styles.modalActions}>
            <Button onPress={() => setNoteModalVisible(false)}>Cancel</Button>
            <Button mode="contained" onPress={addNote}>Add Note</Button>
          </View>
        </Modal>
      </Portal>

      {/* Add Reminder Modal */}
      <Portal>
        <Modal
          visible={reminderModalVisible}
          onDismiss={() => setReminderModalVisible(false)}
          contentContainerStyle={styles.modal}
        >
          <Title>Add New Reminder</Title>
          <TextInput
            label="Title"
            value={reminderForm.title}
            onChangeText={(text) => setReminderForm({ ...reminderForm, title: text })}
            style={styles.input}
          />
          <TextInput
            label="Message"
            value={reminderForm.message}
            onChangeText={(text) => setReminderForm({ ...reminderForm, message: text })}
            multiline
            style={styles.input}
          />
          
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => {
              setPickerType('reminder');
              setShowDatePicker(true);
            }}
          >
            <Text>Date: {formatDate(reminderForm.date)}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => {
              setPickerType('reminder');
              setShowTimePicker(true);
            }}
          >
            <Text>Time: {formatTime(reminderForm.time)}</Text>
          </TouchableOpacity>
          
          <SegmentedButtons
            value={reminderForm.recurring}
            onValueChange={(value) => setReminderForm({ ...reminderForm, recurring: value as any })}
            buttons={[
              { value: 'none', label: 'None' },
              { value: 'daily', label: 'Daily' },
              { value: 'weekly', label: 'Weekly' },
              { value: 'monthly', label: 'Monthly' },
            ]}
            style={styles.recurringButtons}
          />
          <View style={styles.modalActions}>
            <Button onPress={() => setReminderModalVisible(false)}>Cancel</Button>
            <Button mode="contained" onPress={addReminder}>Add Reminder</Button>
          </View>
        </Modal>
      </Portal>

      {/* Edit Modal */}
      <Portal>
        <Modal
          visible={editModalVisible}
          onDismiss={() => setEditModalVisible(false)}
          contentContainerStyle={styles.modal}
        >
          <ScrollView>
            <Title>Edit {editingItem?.type}</Title>
            {editingItem?.type === 'task' && (
              <>
                <TextInput
                  label="Title"
                  value={taskForm.title}
                  onChangeText={(text) => setTaskForm({ ...taskForm, title: text })}
                  style={styles.input}
                />
                <TextInput
                  label="Description"
                  value={taskForm.description}
                  onChangeText={(text) => setTaskForm({ ...taskForm, description: text })}
                  multiline
                  style={styles.input}
                />
                <SegmentedButtons
                  value={taskForm.priority}
                  onValueChange={(value) => setTaskForm({ ...taskForm, priority: value as any })}
                  buttons={[
                    { value: 'low', label: 'Low' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'high', label: 'High' },
                  ]}
                  style={styles.priorityButtons}
                />
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => {
                    setPickerType('task');
                    setShowDatePicker(true);
                  }}
                >
                  <Text>Due Date: {formatDate(taskForm.dueDate)}</Text>
                </TouchableOpacity>
                <SegmentedButtons
                  value={taskForm.category}
                  onValueChange={(value) => setTaskForm({ ...taskForm, category: value })}
                  buttons={categories.map(cat => ({ value: cat, label: cat }))}
                  style={styles.categoryButtons}
                />
              </>
            )}
            {editingItem?.type === 'note' && (
              <>
                <TextInput
                  label="Title"
                  value={noteForm.title}
                  onChangeText={(text) => setNoteForm({ ...noteForm, title: text })}
                  style={styles.input}
                />
                <TextInput
                  label="Content"
                  value={noteForm.content}
                  onChangeText={(text) => setNoteForm({ ...noteForm, content: text })}
                  multiline
                  numberOfLines={4}
                  style={styles.input}
                />
                <TextInput
                  label="Tags (comma separated)"
                  value={noteForm.tags.join(', ')}
                  onChangeText={(text) => setNoteForm({ ...noteForm, tags: text.split(',').map(t => t.trim()).filter(t => t) })}
                  style={styles.input}
                />
                <SegmentedButtons
                  value={noteForm.category}
                  onValueChange={(value) => setNoteForm({ ...noteForm, category: value })}
                  buttons={categories.map(cat => ({ value: cat, label: cat }))}
                  style={styles.categoryButtons}
                />
              </>
            )}
            {editingItem?.type === 'reminder' && (
              <>
                <TextInput
                  label="Title"
                  value={reminderForm.title}
                  onChangeText={(text) => setReminderForm({ ...reminderForm, title: text })}
                  style={styles.input}
                />
                <TextInput
                  label="Message"
                  value={reminderForm.message}
                  onChangeText={(text) => setReminderForm({ ...reminderForm, message: text })}
                  multiline
                  style={styles.input}
                />
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => {
                    setPickerType('reminder');
                    setShowDatePicker(true);
                  }}
                >
                  <Text>Date: {formatDate(reminderForm.date)}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => {
                    setPickerType('reminder');
                    setShowTimePicker(true);
                  }}
                >
                  <Text>Time: {formatTime(reminderForm.time)}</Text>
                </TouchableOpacity>
                <SegmentedButtons
                  value={reminderForm.recurring}
                  onValueChange={(value) => setReminderForm({ ...reminderForm, recurring: value as any })}
                  buttons={[
                    { value: 'none', label: 'None' },
                    { value: 'daily', label: 'Daily' },
                    { value: 'weekly', label: 'Weekly' },
                    { value: 'monthly', label: 'Monthly' },
                  ]}
                  style={styles.recurringButtons}
                />
              </>
            )}
            <View style={styles.modalActions}>
              <Button onPress={() => setEditModalVisible(false)}>Cancel</Button>
              <Button mode="contained" onPress={updateItem}>Update</Button>
            </View>
          </ScrollView>
        </Modal>
      </Portal>

      {/* Date Picker */}
      {showDatePicker && (
        <DateTimePicker
          value={pickerType === 'task' ? taskForm.dueDate : reminderForm.date}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
              if (pickerType === 'task') {
                setTaskForm({ ...taskForm, dueDate: selectedDate });
              } else {
                setReminderForm({ ...reminderForm, date: selectedDate });
              }
            }
          }}
        />
      )}

      {/* Time Picker */}
      {showTimePicker && (
        <DateTimePicker
          value={reminderForm.time}
          mode="time"
          display="default"
          onChange={(event, selectedDate) => {
            setShowTimePicker(false);
            if (selectedDate) {
              setReminderForm({ ...reminderForm, time: selectedDate });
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
  statsCard: {
    margin: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  filtersCard: {
    margin: 16,
    marginTop: 0,
  },
  searchbar: {
    marginBottom: 16,
  },
  tabButtons: {
    marginBottom: 16,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryButtons: {
    flex: 1,
  },
  showCompletedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  content: {
    padding: 16,
    paddingTop: 0,
  },
  card: {
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardTitleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 18,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardDescription: {
    marginBottom: 8,
  },
  cardMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    marginRight: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  tagChip: {
    marginRight: 4,
  },
  checklist: {
    marginTop: 8,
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
  checklistInput: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  checklistTextInput: {
    flex: 1,
  },
  completedText: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  emptyCard: {
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    textAlign: 'center',
    marginBottom: 8,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  modal: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 8,
    maxHeight: '80%',
  },
  input: {
    marginBottom: 16,
  },
  priorityButtons: {
    marginBottom: 16,
  },
  recurringButtons: {
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 16,
  },
  dateButton: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    marginBottom: 16,
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 8,
  },
});
