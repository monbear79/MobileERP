import React, { memo, useCallback, useState, useEffect, useRef } from "react";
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
  NativeEventEmitter,
  NativeModules,
  TextInput,
} from "react-native";
import { palette } from "@/theme/themes";
import { ENUM_FN_KEY } from "@/shared/enum/fnkey.enum";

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
  enableKeyboardShortcut?: boolean; // New prop to enable/disable keyboard shortcut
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
    closeText = "Không",
    showButtonClose = true,
    enableKeyboardShortcut = true, // Default enabled
  }) => {
    const [isOKPressed, setIsOKPressed] = useState(false);
    const [inputFocused, setInputFocused] = useState(false);
    const hiddenInputRef = useRef<TextInput>(null);
    const keyEventSubscription = useRef<any>(null);

    const { KeyEventModule } = NativeModules;

    // Handle OK button press
    const handleOKPress = useCallback(async () => {
      if (isOKPressed) {
        console.log("⚠️ OK button already pressed, ignoring");
        return;
      }

      console.log("✅ OK button pressed");
      setIsOKPressed(true);

      try {
        if (onPressOK) {
          await onPressOK();
        }

        if (closeOnOKPress) {
          onClose();
        }
      } catch (error) {
        console.error("❌ Error in handleOKPress:", error);
      } finally {
        setIsOKPressed(false);
      }
    }, [onPressOK, closeOnOKPress, onClose, isOKPressed]);

    // Handle backdrop press
    const handleBackdropPress = useCallback(() => {
      if (!disableBackdropPress && !isOKPressed) {
        console.log("🖱️ Backdrop pressed, closing dialog");
        onClose();
      }
    }, [disableBackdropPress, onClose, isOKPressed]);

    // Setup keyboard shortcut when modal shows
    useEffect(() => {
      if (!visible || !enableKeyboardShortcut) {
        setInputFocused(false);
        return;
      }

      console.log("🎯 Setting up keyboard shortcut for dialog");

      // Focus hidden input
      const focusTimer = setTimeout(() => {
        if (hiddenInputRef.current) {
          hiddenInputRef.current.focus();
          console.log("🎯 Hidden input focused");
        }
      }, 200);

      // Setup key event listener
      if (KeyEventModule) {
        const eventEmitter = new NativeEventEmitter(KeyEventModule);
        keyEventSubscription.current = eventEmitter.addListener(
          "onKeyEvent",
          (event) => {
            const keyCode = event?.keyCode;
            console.log("🔑 Dialog Key Event:", {
              keyCode,
              visible,
              inputFocused,
              isEnter: keyCode === ENUM_FN_KEY.ENTER,
              isOKPressed,
            });

            // Enter key to confirm (only if not already processing)
            if (keyCode === ENUM_FN_KEY.ENTER && visible && !isOKPressed) {
              console.log("⌨️ Enter key pressed, confirming dialog");
              handleOKPress();
            }
          }
        );
      }

      return () => {
        clearTimeout(focusTimer);
        if (keyEventSubscription.current) {
          keyEventSubscription.current.remove();
          keyEventSubscription.current = null;
        }
        setInputFocused(false);
      };
    }, [visible, enableKeyboardShortcut, handleOKPress, isOKPressed]);

    // Handle input focus/blur
    const handleInputFocus = useCallback(() => {
      console.log("🎯 Hidden input got focus");
      setInputFocused(true);
    }, []);

    const handleInputBlur = useCallback(() => {
      console.log("😴 Hidden input lost focus");
      setInputFocused(false);

      // Refocus if modal still visible and keyboard shortcut enabled
      if (visible && enableKeyboardShortcut) {
        setTimeout(() => {
          if (hiddenInputRef.current && visible) {
            hiddenInputRef.current.focus();
          }
        }, 100);
      }
    }, [visible, enableKeyboardShortcut]);

    // Render content helper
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

    // Render title helper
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

    // Accessibility announcement
    useEffect(() => {
      if (visible) {
        Platform.OS === "ios" &&
          AccessibilityInfo.announceForAccessibility(
            `Dialog opened. ${typeof title === "string" ? title : ""}`
          );
      }
    }, [visible, title]);

    if (!visible) return null;

    return (
      <Modal
        animationType="fade"
        transparent={true}
        visible={visible}
        onRequestClose={onClose}
        hardwareAccelerated={true}
        statusBarTranslucent={true}
        supportedOrientations={["portrait", "landscape"]}
        onShow={() => {
          console.log("📱 Dialog modal showed");
        }}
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
                {/* Close button */}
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

                {/* Hidden input for keyboard shortcuts */}
                {enableKeyboardShortcut && (
                  <TextInput
                    ref={hiddenInputRef}
                    style={styles.hiddenInput}
                    autoFocus={true}
                    showSoftInputOnFocus={false}
                    onFocus={handleInputFocus}
                    onBlur={handleInputBlur}
                    onSubmitEditing={handleOKPress}
                    returnKeyType="done"
                    accessible={false}
                  />
                )}

                {/* Dialog content */}
                {renderTitle(title)}
                {renderContent(message)}

                {/* Action buttons */}
                <View style={styles.buttonContainer}>
                  {showButtonClose && (
                    <TouchableOpacity
                      style={[styles.button, styles.cancelButton]}
                      onPress={onClose}
                      accessibilityLabel={closeText}
                      accessibilityRole="button"
                      disabled={isOKPressed}
                    >
                      <Text
                        style={[styles.buttonText, styles.cancelButtonText]}
                      >
                        {closeText}
                      </Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={[
                      styles.button,
                      styles.confirmButton,
                      // Visual feedback when keyboard shortcut is active
                      enableKeyboardShortcut &&
                        inputFocused &&
                        styles.keyboardActiveButton,
                      isOKPressed && styles.buttonDisabled,
                    ]}
                    onPress={handleOKPress}
                    accessibilityLabel={okText}
                    accessibilityRole="button"
                    disabled={isOKPressed}
                  >
                    <Text style={styles.buttonText}>
                      {okText}
                      {enableKeyboardShortcut && inputFocused && " (Enter)"}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Debug info - only in development */}
                {/* {__DEV__ && enableKeyboardShortcut && (
                  <View style={styles.debugInfo}>
                    <Text style={styles.debugText}>
                      🎯 Focus: {inputFocused ? "✅" : "❌"} | Processing:{" "}
                      {isOKPressed ? "⏳" : "✅"}
                    </Text>
                  </View>
                )} */}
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
    color: palette.Gray_500,
  },
  modalText: {
    marginBottom: 15,
    textAlign: "center",
    fontSize: 16,
    lineHeight: 22,
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 10,
    marginTop: 20,
  },
  button: {
    minWidth: 100,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 20,
    elevation: 2,
  },
  confirmButton: {
    backgroundColor: palette.DarkGreen,
  },
  cancelButton: {
    backgroundColor: palette.White,
    borderWidth: 1,
    borderColor: palette.Gray_500,
  },
  keyboardActiveButton: {
    borderWidth: 2,
    borderColor: palette.Light_Blue || "#007AFF",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
    fontSize: 16,
  },
  cancelButtonText: {
    color: palette.DarkGreen,
  },
  closeButton: {
    position: "absolute",
    right: 10,
    top: 10,
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  closeButtonText: {
    fontSize: 24,
    color: "#666",
  },
  hiddenInput: {
    position: "absolute",
    left: -9999,
    top: -9999,
    width: 1,
    height: 1,
    opacity: 0,
  },
  debugInfo: {
    position: "absolute",
    top: -35,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.8)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  debugText: {
    color: "white",
    fontSize: 10,
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
  },
});

CDialog.displayName = "CDialog";

export default CDialog;
