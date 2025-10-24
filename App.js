import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";

function App() {
  // 문제와 정답을 저장할 상태
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [notes, setNotes] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null); // 수정 중인 노트의 인덱스

  // 컴포넌트 마운트 시 데이터 로드
  useEffect(() => {
    loadNotes();
  }, []);

  // AsyncStorage에서 데이터 불러오기
  const loadNotes = async () => {
    try {
      const storedNotes = await AsyncStorage.getItem("notes");
      if (storedNotes !== null) {
        setNotes(JSON.parse(storedNotes));
      }
    } catch (error) {
      console.error("Failed to load notes:", error);
    }
  };

  // notes가 변경될 때마다 AsyncStorage에 저장
  useEffect(() => {
    if (notes.length >= 0) {
      saveNotes();
    }
  }, [notes]);

  const saveNotes = async () => {
    try {
      await AsyncStorage.setItem("notes", JSON.stringify(notes));
    } catch (error) {
      console.error("Failed to save notes:", error);
    }
  };

  // 문제와 정답을 입력하는 폼을 제출할 때 호출되는 함수
  const handleSubmit = () => {
    if (!question.trim() || !answer.trim()) {
      Alert.alert("알림", "문제와 정답을 모두 입력해주세요.");
      return;
    }

    if (editingIndex !== null) {
      // 수정 중인 노트의 경우
      const updatedNotes = [...notes];
      updatedNotes[editingIndex] = { question, answer };
      setNotes(updatedNotes);
      setEditingIndex(null);
    } else {
      // 새로운 오답 노트를 추가하는 경우
      setNotes([...notes, { question, answer }]);
    }
    // 입력 필드 초기화
    setQuestion("");
    setAnswer("");
  };

  // 오답 노트 삭제 함수
  const deleteNote = (index) => {
    Alert.alert("삭제 확인", "정말로 삭제하시겠습니까?", [
      {
        text: "취소",
        style: "cancel",
      },
      {
        text: "삭제",
        onPress: () => {
          const newNotes = [...notes];
          newNotes.splice(index, 1);
          setNotes(newNotes);
        },
        style: "destructive",
      },
    ]);
  };

  // 오답 노트 수정 함수
  const editNote = (index) => {
    const noteToEdit = notes[index];
    setQuestion(noteToEdit.question);
    setAnswer(noteToEdit.answer);
    setEditingIndex(index);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <ScrollView style={styles.scrollView}>
        <Text style={styles.title}>오답 노트</Text>

        <View style={styles.form}>
          <Text style={styles.label}>문제:</Text>
          <TextInput
            style={styles.input}
            value={question}
            onChangeText={setQuestion}
            placeholder="문제를 입력하세요"
            multiline
          />

          <Text style={styles.label}>정답:</Text>
          <TextInput
            style={styles.input}
            value={answer}
            onChangeText={setAnswer}
            placeholder="정답을 입력하세요"
            multiline
          />

          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
            <Text style={styles.submitButtonText}>
              {editingIndex !== null ? "수정" : "저장"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.subtitle}>오답 목록</Text>

        <View style={styles.notesContainer}>
          {notes.map((note, index) => (
            <View key={index} style={styles.noteCard}>
              <Text style={styles.noteQuestion}>
                <Text style={styles.bold}>문제:</Text> {note.question}
              </Text>
              <Text style={styles.noteAnswer}>
                <Text style={styles.bold}>정답:</Text> {note.answer}
              </Text>
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[styles.button, styles.deleteButton]}
                  onPress={() => deleteNote(index)}
                >
                  <Text style={styles.buttonText}>삭제</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, styles.editButton]}
                  onPress={() => editNote(index)}
                >
                  <Text style={styles.buttonText}>수정</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollView: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 40,
    marginBottom: 20,
    color: "#333",
  },
  subtitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 30,
    marginBottom: 15,
    color: "#333",
  },
  form: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#555",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 15,
    backgroundColor: "#fff",
    minHeight: 50,
  },
  submitButton: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  notesContainer: {
    marginBottom: 30,
  },
  noteCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  noteQuestion: {
    fontSize: 16,
    marginBottom: 10,
    color: "#333",
  },
  noteAnswer: {
    fontSize: 16,
    marginBottom: 15,
    color: "#333",
  },
  bold: {
    fontWeight: "bold",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  button: {
    flex: 1,
    padding: 10,
    borderRadius: 6,
    alignItems: "center",
    marginHorizontal: 5,
  },
  deleteButton: {
    backgroundColor: "#f44336",
  },
  editButton: {
    backgroundColor: "#2196F3",
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
});

export default App;
