<template>
 <div>
    <h1>Exam 11</h1>
    <p>{{ message }}</p>
    <li v-for="item in student" :key="item.id">
        {{ item.id }} - {{ item.name }} - {{ item.age }} - {{ item.major }}
    </li>
 </div>   
</template>

<script setup>
import { ref, onMounted } from "vue";

const message = ref("Hello Vue 3");
const name1= ref("");
const name2= ref("");
const name3= ref("");
const student =[
  { id: 1, name: "Alice", age: 22, major: "Mathematics" },
  { id: 2, name: "Bob", age: 21, major: "Physics" },
  { id: 3, name: "Charlie", age: 23, major: "Chemistry" }   
];
console.log(student);

</script>