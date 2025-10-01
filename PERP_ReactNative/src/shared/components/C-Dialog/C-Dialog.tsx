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
  enableKeyboardShortcut?: boolean;

  /** NEW: bật style V2 (header bar + footer full-width 2 nút) */
  useV2Style?: boolean;
  /** NEW: màu tùy biến cho V2 (không bắt buộc) */
  titleBarColor?: string;
  okButtonColor?: string;
  cancelButtonColor?: string;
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
    enableKeyboardShortcut = true,

    // NEW props
    useV2Style = false,
    titleBarColor = palette.DarkGreen,
    okButtonColor = palette.DarkGreen,
    cancelButtonColor = "#EDEFF2",
  }) => {
    const [isOKPressed, setIsOKPressed] = useState(false);
    const [inputFocused, setInputFocused] = useState(false);
    const hiddenInputRef = useRef<TextInput>(null);
    const keyEventSubscription = useRef<any>(null);

    const { KeyEventModule } = NativeModules;

    // Handle OK button press
    const handleOKPress = useCallback(async () => {
      if (isOKPressed) return;
      setIsOKPressed(true);
      try {
        if (onPressOK) await onPressOK();
        if (closeOnOKPress) onClose();
      } catch (error) {
        console.error("❌ Error in handleOKPress:", error);
      } finally {
        setIsOKPressed(false);
      }
    }, [onPressOK, closeOnOKPress, onClose, isOKPressed]);

    // Handle backdrop press
    const handleBackdropPress = useCallback(() => {
      if (!disableBackdropPress && !isOKPressed) onClose();
    }, [disableBackdropPress, onClose, isOKPressed]);

    // Setup keyboard shortcut when modal shows
    useEffect(() => {
      if (!visible || !enableKeyboardShortcut) {
        setInputFocused(false);
        return;
      }

      const focusTimer = setTimeout(() => {
        hiddenInputRef.current?.focus();
      }, 200);

      if (KeyEventModule) {
        const eventEmitter = new NativeEventEmitter(KeyEventModule);
        keyEventSubscription.current = eventEmitter.addListener(
          "onKeyEvent",
          (event) => {
            const keyCode = event?.keyCode;
            if (keyCode === ENUM_FN_KEY.ENTER && visible && !isOKPressed) {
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

    // input focus handlers
    const handleInputFocus = useCallback(() => setInputFocused(true), []);
    const handleInputBlur = useCallback(() => {
      setInputFocused(false);
      if (visible && enableKeyboardShortcut) {
        setTimeout(() => hiddenInputRef.current?.focus(), 100);
      }
    }, [visible, enableKeyboardShortcut]);

    // Render helpers
    const renderContent = useCallback((content: string | React.ReactNode) => {
      if (typeof content === "string") {
        return (
          <Text
            numberOfLines={10}
            style={styles.modalText}
            accessible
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
              accessible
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
        transparent
        visible={visible}
        onRequestClose={onClose}
        hardwareAccelerated
        statusBarTranslucent
        supportedOrientations={["portrait", "landscape"]}
      >
        <TouchableWithoutFeedback onPress={handleBackdropPress}>
          <View style={styles.centeredView}>
            <TouchableWithoutFeedback>
              <View
 style={[
    styles.modalView,
    useV2Style && { paddingBottom: 0,borderRadius:0},
  ]}                accessible
                accessibilityViewIsModal
                accessibilityRole="alert"
              >
                {/* Hidden input for keyboard shortcuts */}
                {enableKeyboardShortcut && (
                  <TextInput
                    ref={hiddenInputRef}
                    style={styles.hiddenInput}
                    autoFocus
                    showSoftInputOnFocus={false}
                    onFocus={handleInputFocus}
                    onBlur={handleInputBlur}
                    onSubmitEditing={handleOKPress}
                    returnKeyType="done"
                    accessible={false}
                  />
                )}

                {/* === V2 HEADER BAR (nếu bật) === */}
                {useV2Style ? (
                  <View
                    style={[
                      v2.headerBar,
                      { backgroundColor: titleBarColor },
                    ]}
                  >
                    <Text style={v2.headerTitle}>
                      {typeof title === "string" ? title.toUpperCase() : title}
                    </Text>
                  </View>
                ) : (
                  <>
                    {/* Nút đóng dấu X (tuỳ chọn) */}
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
                    {/* Title cũ */}
                    {renderTitle(title)}
                  </>
                )}

                {/* Body */}

{useV2Style ? (
  <View style={v2.body}>{renderContent(message)}</View>
) : (
  renderContent(message)
)}

                {/* Footer */}
                {useV2Style ? (
                  <View style={v2.footerRow}>
                    {showButtonClose && (
                      <TouchableOpacity
                        style={[
                          v2.footerBtn,
                          { backgroundColor: cancelButtonColor },
                        ]}
                        onPress={onClose}
                        disabled={isOKPressed}
                        accessibilityLabel={closeText}
                        accessibilityRole="button"
                      >
                        <Text style={[v2.footerBtnText, { color: "#6B7280" }]}>
                          {(closeText || "ĐÓNG").toUpperCase()}
                        </Text>
                      </TouchableOpacity>
                    )}

                    <TouchableOpacity
                      style={[
                        v2.footerBtn,
                        { backgroundColor: okButtonColor },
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
                      <Text style={[v2.footerBtnText, { color: "#fff" }]}>
                        {(okText || "Đồng ý").toUpperCase()}
                        {enableKeyboardShortcut && inputFocused ? " (ENTER)" : ""}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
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
                )}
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

const v2 = StyleSheet.create({
  headerBar: {
    alignSelf: "stretch",
    marginHorizontal: -MODAL_PADDING,
    marginTop: -MODAL_PADDING,
    paddingVertical: 15,
    paddingHorizontal: 16,
   
  },
  headerTitle: {
    color: "#fff",
    fontWeight: "400",
    fontSize: 16,
    textAlign: "center",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    
  },
  body: {
    alignSelf: "stretch",
    paddingTop: 10,
    paddingHorizontal: 10,
    marginTop:20,
    marginBottom: 20, 
     


  },
  divider: {
    alignSelf: "stretch",
    height: 1,
    backgroundColor: "#E5E7EB",
    marginTop: 4,
    marginHorizontal: -MODAL_PADDING,
  },
  footerRow: {
    flexDirection: "row",
    alignSelf: "stretch",
    marginHorizontal: -MODAL_PADDING,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    marginTop: 20, // đẩy footer xuống cuối
  },
  footerBtn: {
    flex: 1,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  leftBtn: {
  },
  rightBtn: {
  },
  footerBtnText: {
    fontSize: 16,
    fontWeight: "800",
    textTransform: "uppercase",
  },
});



CDialog.displayName = "CDialog";
export default CDialog;