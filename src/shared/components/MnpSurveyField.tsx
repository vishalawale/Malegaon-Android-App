
import React from 'react';
import {TextInputProps} from 'react-native';
import {MnpTextInput} from './MnpTextInput';

type MnpSurveyFieldProps = TextInputProps & {
  label: string;
  required?: boolean;
  error?: string;
};

export const MnpSurveyField = ({
  label,
  required = false,
  error,
  ...inputProps
}: MnpSurveyFieldProps) => {
  return (
    <MnpTextInput
      label={label}
      required={required}
      error={error}
      {...inputProps}
    />
  );
};
