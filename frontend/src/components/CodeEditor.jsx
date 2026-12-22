import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';

function CodeEditor({ value, onChange, placeholder = '', height = '180px' }) {
  return (
    <div className="code-editor-wrapper">
      <CodeMirror
        value={value}
        height={height}
        theme={oneDark}
        extensions={[javascript()]}
        placeholder={placeholder}
        onChange={(val) => onChange(val)}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          foldGutter: false,
          autocompletion: true,
          bracketMatching: true,
          closeBrackets: true,
        }}
      />
    </div>
  );
}

export default CodeEditor;
