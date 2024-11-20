import * as React from 'react';
import CShiftTerminal from '../shared/components/C-ShiftTerminal';
import { zustandMMKVStorage } from '@/shared/utils/storage';
import { ENUM_FUNCTION_NAME } from '@/shared/enum/function-name.enum';
import { Alert, Text } from 'react-native';


const SrcEndShift: React.FC = ((props: any) => {
   const checkEDA = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION)
    return(
        checkEDA ? (
        <CShiftTerminal type={2} />
        ) : <Text style={{color:'red'}}>Chưa mở ca</Text>
    )

});

export default SrcEndShift