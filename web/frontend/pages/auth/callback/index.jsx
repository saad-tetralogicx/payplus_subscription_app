import React, {useEffect } from 'react'
import {
  Loading,
} from '@shopify/polaris'
import {useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const navigate = useNavigate();
  useEffect(()=>{
    navigate('/')
  })
  return (
    <Loading />
  );
}
