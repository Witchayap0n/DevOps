<template>
  <div><button @click="listData">CLICK1</button> listData: {{ count }}</div>
  <div><button @click="listData2">CLICK2</button> listData: {{ count }}</div>
</template>
<script setup>
import { ref } from "vue";
import axios from "axios";

const count = ref(0);
const listData = async () => {
   const data = await axios.get('http://localhost:7000/health');
    console.log(data.data);
  count.value = data.total;
  console.log("Count is:", count.value);
};
const listData2 = async () => {
  const respons = await axios.get('http://localhost:7000/api/users/list?code=CAT01');
  console.log("data1=",respons.data.message);
  console.log("data2=",respons.data.list[0].code);
//   count.value = data2.total;
//   console.log("Count is:", count.value);
};
</script>