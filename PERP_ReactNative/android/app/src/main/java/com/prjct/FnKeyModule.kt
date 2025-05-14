package com.prjct

import android.content.Context
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule
import android.util.Log


class FnKeyModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    companion object {
        lateinit var reactContext: ReactApplicationContext

        fun sendKeyEvent(keyCode: Int) {
            try {
                val params = Arguments.createMap()
                params.putInt("keyCode", keyCode)
                reactContext
                    .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                    .emit("onKeyEvent", params)
            } catch (e: Exception) {
                Log.e("KeyEventModule", "Error sending key event", e)
            }
}

    }

    init {
        FnKeyModule.reactContext = reactContext // rõ ràng: gán tham số cho biến companion
    }


    override fun getName(): String {
        return "FnKeyModule"
    }
}