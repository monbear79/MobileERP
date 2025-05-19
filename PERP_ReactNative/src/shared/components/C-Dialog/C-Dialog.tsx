import React, { memo, useCallback, useState } from "react";
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  TouchableWithoutFeedback,
  Platform,
  AccessibilityInfo,
  DeviceEventEmitter,
  Alert,
} from "react-native";
import { palette } from "@/theme/themes";

// Constants
const SCREEN_WIDTH = Dimensions.get("window").width;
const MODAL_PADDING = 35;
const MODAL_WIDTH = SCREEN_WIDTH - 50;

interface CDialogProps {
  visible: boolean;
  onClose: () => void;
  title: string | React.ReactNode;
  message: string | React.ReactNode;
  onPressOK?: () => void | Promise<void>;
  closeOnOKPress?: boolean;
  okText?: string;
  closeText?: string;
  showButtonClose?: boolean;
  showClose?: boolean;
  disableBackdropPress?: boolean;
}

const CDialog: React.FC<CDialogProps> = memo(
  ({
    visible,
    onClose,
    title,
    message,
    onPressOK,
    closeOnOKPress = true,
    okText = "Đồng ý",
    showClose = false,
    disableBackdropPress = true,
    closeText,
    showButtonClose = true,
  }) => {
    const [isOKPressed, setIsOKPressed] = useState(false); // Thêm trạng thái để theo dõi việc nhấn OK

    // Handlers
    const handleOKPress = useCallback(async () => {
      setIsOKPressed(true); // Đánh dấu rằng nút OK đã được nhấn
      try {
        if (onPressOK) {
          await onPressOK();
        }

        if (closeOnOKPress) {
          onClose();
        }
      } catch (error) {
        console.error("Error in OK press handler:", error);
      } finally {
        setIsOKPressed(false); // Reset trạng thái sau khi xử lý
      }
    }, [onPressOK, closeOnOKPress, onClose]);

    const handleBackdropPress = useCallback(() => {
      if (!disableBackdropPress && !isOKPressed) {
        // Chỉ đóng nếu không nhấn OK
        onClose();
      }
    }, [disableBackdropPress, onClose, isOKPressed]);

    // Renderers
    const renderContent = useCallback((content: string | React.ReactNode) => {
      if (typeof content === "string") {
        return (
          <Text
            numberOfLines={10}
            style={styles.modalText}
            accessible={true}
            accessibilityRole="text"
            accessibilityLabel={content}
          >
            {content}
          </Text>
        );
      }
      return content;
    }, []);

    const renderTitle = useCallback(
      (titleContent: string | React.ReactNode) => {
        if (typeof titleContent === "string") {
          return (
            <Text
              style={styles.modalTitle}
              accessible={true}
              accessibilityRole="header"
              accessibilityLabel={titleContent}
            >
              {titleContent}
            </Text>
          );
        }
        return titleContent;
      },
      []
    );

    // Effects
    React.useEffect(() => {
      if (visible) {
        // Announce dialog for screen readers
        Platform.OS === "ios" &&
          AccessibilityInfo.announceForAccessibility(
            `Dialog opened. ${typeof title === "string" ? title : ""}`
          );
      }
    }, [visible, title]);

    // React.useEffect(() => {
    //   const subscription = DeviceEventEmitter.addListener(
    //     "onKeyEvent",
    //     (event) => {
    //       const { keyCode } = event;

    //       console.log("🟨 Received keyCode:", keyCode);

    //       if (visible) {
    //         if (keyCode === 66 || keyCode === 160 || keyCode === 23) {
    //           Alert.alert("✅ Enter pressed", `Key code: ${keyCode}`);
    //           // handleOKPress();
    //         } else {
    //           Alert.alert("⚠️ Key pressed", `Unhandled keyCode: ${keyCode}`);
    //         }
    //       }
    //     }
    //   );
    //   return () => {
    //     subscription.remove();
    //   };
    // }, [visible]);

    return (
      <Modal
        animationType="fade"
        transparent={true}
        visible={visible}
        onRequestClose={onClose}
        hardwareAccelerated={true}
        statusBarTranslucent={true}
        supportedOrientations={["portrait", "landscape"]}
      >
        <TouchableWithoutFeedback onPress={handleBackdropPress}>
          <View style={styles.centeredView}>
            <TouchableWithoutFeedback>
              <View
                style={styles.modalView}
                accessible={true}
                accessibilityViewIsModal={true}
                accessibilityRole="alert"
              >
                {showClose && (
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={onClose}
                    accessibilityLabel="Close dialog"
                    accessibilityRole="button"
                  >
                    <Text style={styles.closeButtonText}>×</Text>
                  </TouchableOpacity>
                )}

                {renderTitle(title)}
                {renderContent(message)}

                <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
                  {showButtonClose && (
                    <TouchableOpacity
                      style={[
                        styles.button,
                        {
                          backgroundColor: palette.White,
                          borderWidth: 0.5,
                          borderColor: palette.Gray_500,
                        },
                      ]}
                      onPress={onClose}
                      accessibilityLabel={okText}
                      accessibilityRole="button"
                    >
                      <Text
                        style={[
                          styles.buttonText,
                          { color: palette.DarkGreen },
                        ]}
                      >
                        {closeText ? closeText : "Không"}
                      </Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={styles.button}
                    onPress={handleOKPress}
                    accessibilityLabel={okText}
                    accessibilityRole="button"
                  >
                    <Text style={styles.buttonText}>
                      {okText ? okText : "Đồng ý"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    );
  }
);

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalView: {
    width: MODAL_WIDTH,
    backgroundColor: "white",
    borderRadius: 20,
    padding: MODAL_PADDING,
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },
  modalText: {
    marginBottom: 15,
    textAlign: "center",
  },
  button: {
    width: 120,
    backgroundColor: palette.DarkGreen,
    borderRadius: 10,
    padding: 10,
    elevation: 2,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  closeButton: {
    position: "absolute",
    right: 10,
    top: 10,
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: 24,
    color: "#666",
  },
});

CDialog.displayName = "CDialog";

export default CDialog;
