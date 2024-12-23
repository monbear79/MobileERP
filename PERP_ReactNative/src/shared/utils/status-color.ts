import { palette } from "@/theme/themes";

export const getStatusColor = {
    getStatusDomesticOrderColor : (StatusID) => {
        switch (StatusID){
            case 1:
                return palette.Black; // đang soạn thảo
            case 2:
                return palette.Light_Blue; //   gửi tới hachi
            case 3:
                return palette.Orange_300; // đang nhận hàng
            case 4:
                return palette.Red_500; // trả về
            case 5:
                return palette.Orange_500; // treo chờ hàng bổ sung
            case 6:
                return palette.DarkGreen; //hoàn tất
        }
    }
}