import { useDispatch, useSelector } from 'react-redux';

// TODO: create typed hooks once, here:
//   export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
//   export const useAppSelector = useSelector.withTypes<RootState>();
// (import AppDispatch and RootState as types from './store')
export const useAppDispatch = useDispatch;
export const useAppSelector = useSelector;
