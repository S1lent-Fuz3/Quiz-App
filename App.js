import React, { useMemo, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button, ButtonGroup } from '@rneui/themed';

const Stack = createNativeStackNavigator();

/*
Sample correct answers:
1) React Native can build mobile apps. -> True
2) Which one is a JavaScript framework? -> React
3) Select all fruits. -> Apple and Banana
*/

const SAMPLE_QUESTIONS = [
  {
    prompt: 'React Native can build mobile apps.',
    type: 'true-false',
    choices: ['False', 'True'],
    correct: 1,
  },
  {
    prompt: 'Which one is a JavaScript framework?',
    type: 'multiple-choice',
    choices: ['Photoshop', 'React', 'Excel', 'Word'],
    correct: 1,
  },
  {
    prompt: 'Select all fruits.',
    type: 'multiple-answer',
    choices: ['Apple', 'Carrot', 'Banana', 'Potato'],
    correct: [0, 2],
  },
];

function arraysMatch(a = [], b = []) {
  if (a.length !== b.length) return false;
  const first = [...a].sort((x, y) => x - y);
  const second = [...b].sort((x, y) => x - y);
  return first.every((value, index) => value === second[index]);
}

function isCorrect(question, answer) {
  if (question.type === 'multiple-answer') {
    return Array.isArray(answer) && arraysMatch(answer, question.correct);
  }
  return answer === question.correct;
}

function toArray(answer) {
  if (Array.isArray(answer)) return answer;
  if (answer === null || answer === undefined) return [];
  return [answer];
}

function HomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.centered}>
        <Text style={styles.title}>Quiz App</Text>
        <Text style={styles.subtitle}>Tap below to begin.</Text>
        <Button
          title="Start Quiz"
          onPress={() =>
            navigation.replace('Question', {
              data: SAMPLE_QUESTIONS,
              index: 0,
              answers: [],
            })
          }
        />
      </View>
    </SafeAreaView>
  );
}

export function Question({ route, navigation }) {
  const { data, index, answers } = route.params;
  const question = data[index];
  const isMultiAnswer = question.type === 'multiple-answer';

  const [selected, setSelected] = useState(isMultiAnswer ? [] : null);

  const nextDisabled = useMemo(() => {
    if (isMultiAnswer) return !selected.length;
    return selected === null || selected === undefined;
  }, [isMultiAnswer, selected]);

  const handleNext = () => {
    const updatedAnswers = [...answers, selected];
    const isLast = index === data.length - 1;

    if (isLast) {
      navigation.replace('Summary', {
        data,
        answers: updatedAnswers,
      });
    } else {
      navigation.replace('Question', {
        data,
        index: index + 1,
        answers: updatedAnswers,
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.screenPadding}>
        <Text style={styles.progress}>
          Question {index + 1} of {data.length}
        </Text>

        <Text style={styles.prompt}>{question.prompt}</Text>
        <Text style={styles.typeText}>Type: {question.type}</Text>

        <ButtonGroup
          testID="choices"
          buttons={question.choices}
          vertical
          selectMultiple={isMultiAnswer}
          selectedIndex={!isMultiAnswer ? selected : undefined}
          selectedIndexes={isMultiAnswer ? selected : undefined}
          onPress={(value) => setSelected(value)}
          containerStyle={styles.groupContainer}
        />

        <Button
          testID="next-question"
          title={index === data.length - 1 ? 'Finish Quiz' : 'Next Question'}
          onPress={handleNext}
          disabled={nextDisabled}
        />
      </View>
    </SafeAreaView>
  );
}

export function Summary({ route }) {
  const { data, answers } = route.params;

  const totalScore = data.reduce((sum, question, index) => {
    return sum + (isCorrect(question, answers[index]) ? 1 : 0);
  }, 0);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.screenPadding}>
        <Text style={styles.title}>Summary</Text>

        <Text testID="total" style={styles.total}>
          Total Score: {totalScore} / {data.length}
        </Text>

        {data.map((question, questionIndex) => {
          const chosen = toArray(answers[questionIndex]);
          const gotItRight = isCorrect(question, answers[questionIndex]);

          return (
            <View key={questionIndex} style={styles.card}>
              <Text style={styles.questionTitle}>
                {questionIndex + 1}. {question.prompt}
              </Text>

              <Text style={gotItRight ? styles.correct : styles.incorrect}>
                {gotItRight ? 'Correct' : 'Incorrect'}
              </Text>

              {question.choices.map((choice, choiceIndex) => {
                const correctChoice = Array.isArray(question.correct)
                  ? question.correct.includes(choiceIndex)
                  : question.correct === choiceIndex;

                const chosenChoice = chosen.includes(choiceIndex);

                let style = styles.choice;

                if (correctChoice) {
                  style = [styles.choice, styles.bold];
                } else if (chosenChoice && !correctChoice) {
                  style = [styles.choice, styles.strike];
                }

                return (
                  <Text key={choiceIndex} style={style}>
                    • {choice}
                  </Text>
                );
              })}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerBackVisible: false,
          gestureEnabled: false,
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Question" component={Question} />
        <Stack.Screen name="Summary" component={Summary} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  screenPadding: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
  },
  progress: {
    fontSize: 16,
    marginBottom: 10,
  },
  prompt: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 10,
  },
  typeText: {
    fontSize: 14,
    marginBottom: 16,
  },
  groupContainer: {
    marginBottom: 24,
  },
  total: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 20,
  },
  card: {
    marginBottom: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
  },
  questionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  correct: {
    color: 'green',
    marginBottom: 10,
  },
  incorrect: {
    color: 'red',
    marginBottom: 10,
  },
  choice: {
    fontSize: 16,
    marginBottom: 6,
  },
  bold: {
    fontWeight: '700',
  },
  strike: {
    textDecorationLine: 'line-through',
  },
});