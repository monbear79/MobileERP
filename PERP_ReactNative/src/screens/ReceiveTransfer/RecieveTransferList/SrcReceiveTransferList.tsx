import {Button, StyleSheet, Text, View} from "react-native"
import * as React from 'react';
import { CCustomList } from "@/shared/components/C-CustomList/CCustomList";

const SrcRecieveTranferList: React.FC = (props: any) => {
     const data = [
        { text: "Khám phá những bí ẩn của vũ trụ và những hành tinh xa xôi", value: 1 },
        { text: "Hành trình tìm hiểu lịch sử nhân loại qua các thời kỳ", value: 2 },
        { text: "Cách mạng công nghệ và tương lai của trí tuệ nhân tạo", value: 3 },
        { text: "Tìm kiếm sự sống ngoài hành tinh: Sự thật và giả thuyết", value: 4 },
        { text: "Tác động của biến đổi khí hậu lên các hệ sinh thái", value: 5 },
        { text: "Sự phát triển của khoa học y tế trong thế kỷ 21", value: 6 },
        { text: "Những phát minh thay đổi thế giới: Từ lửa đến internet", value: 7 },
        { text: "Nghệ thuật và văn hóa: Sự tiến hóa qua các thế hệ", value: 8 },
        { text: "Cuộc cách mạng xanh: Giải pháp cho tương lai bền vững", value: 9 },
        { text: "Tầm quan trọng của giáo dục trong sự phát triển xã hội", value: 10 },
        { text: "Các cuộc hành trình thám hiểm dưới đáy đại dương", value: 11 },
        { text: "Tương lai của năng lượng tái tạo và sự phụ thuộc vào năng lượng sạch", value: 12 },
        { text: "Công nghệ blockchain và tiềm năng thay đổi nền kinh tế toàn cầu", value: 13 },
        { text: "Sự thay đổi của các thành phố thông minh và cuộc sống đô thị", value: 14 },
        { text: "Bí mật của các nền văn minh cổ đại và các di tích lịch sử", value: 15 }
      ];

  return (
    <View style={styles.container}>
      <CCustomList data={data} type={0} />
    </View>

  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor:'white',
    padding: 7
  }
})

export default SrcRecieveTranferList
