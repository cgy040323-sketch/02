import React from 'https://unpkg.com/react@18/umd/react.development.js';
import ReactDOM from 'https://unpkg.com/react-dom@18/umd/react-dom.development.js';
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r154/three.min.js';

// 设置全局变量以便在App.js中使用
window.React = React;
window.ReactDOM = ReactDOM;
window.THREE = THREE;

// 导入App组件
import('./App.js').then(({ default: App }) => {
  // 使用兼容的渲染方式
  ReactDOM.render(React.createElement(App), document.getElementById('root'));
});