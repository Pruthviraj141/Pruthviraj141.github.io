import { Component, type ReactNode } from 'react';
/** Failed decorative chunks never remove readable content or source links. */
export class EnhancementBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?this.props.fallback:this.props.children;}
}
